import gsap from "gsap";
import { Observer } from "gsap/Observer";
import {
  BoxGeometry,
  Color,
  DataArrayTexture,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  RedFormat,
  Scene,
  SRGBColorSpace,
  ShaderMaterial,
  UnsignedByteType,
  Vector3,
  WebGLRenderer,
} from "three";

import { composeWall, type Block, type Crop, type WallPhoto } from "./layout";
import { fragmentShader, vertexShader } from "./shaders";

gsap.registerPlugin(Observer);

const FOV = 45;
const MAX_DPR = 2;
const LAYER_WIDTH = 768;
const LAYER_HEIGHT = 1024;
/** Slow drift of a wall nobody is touching, in pixels per second. */
const DRIFT = 14;
/** Below this speed, in pixels per second, the wall counts as stopped. */
const STILL_SPEED = 40;
/** Quiet time after the last turn of the wheel, in milliseconds. */
const SETTLE = 140;
/** Light of the details; whole photographs stay at 1 and lead the eye. */
const DETAIL_LIGHT = 0.66;
/** How long a chosen photograph stays lit before its page opens, in milliseconds. */
const OPENING = 560;
/** Sharp photographs fetched at the same time. */
const PARALLEL = 4;
/** Head start of a page's own images over the wall behind them, in milliseconds. */
const HEAD_START = 2500;
/** The film, in seconds: the camera's way to a photograph, and its time there. */
const TRAVEL = 1.5;
const HOLD = 3.2;
/** Longest wait, in milliseconds, for a sharp photograph before a shot begins. */
const PATIENCE = 1500;

/**
 * What the wall is doing.
 * wall: dense, endless, draggable. hidden: faded out, while the page shows its
 * own photographs. far: a dim presence behind text. film: in the dark, the
 * camera goes from one photograph to the next by itself.
 */
export type SceneName = "wall" | "hidden" | "far" | "film";

/** What the film shows: a photograph and whether to read its words, or the end. */
export type Shot = { photo: number; words: boolean } | "end";

type Pose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  cw: number;
  ch: number;
  light: number;
};

type Tile = Block & {
  seed: number;
  /** How far the block stands out of the wall, from 0 to 1. */
  relief: number;
  from: Pose;
  now: Pose;
  /** Progress from `from` to the place the current scene asks for. */
  p: number;
  lift: number;
  glow: number;
};

type Options = {
  canvas: HTMLCanvasElement;
  photos: WallPhoto[];
  onHover: (photo: number | null) => void;
  onOpen: (photo: number) => void;
  onDrag: () => void;
  /** The camera begins to leave the first photograph. */
  onPullBack: () => void;
  onShot: (shot: Shot) => void;
};

export type WallStage = {
  ready: Promise<void>;
  /** `brief` shortens the opening for someone who has already seen it. */
  start: (scene: SceneName, brief: boolean) => void;
  show: (scene: SceneName) => void;
  /** Brings a photograph to the middle of the wall, for keyboard users. */
  reveal: (photo: number | null) => void;
  nudge: (x: number, y: number) => void;
  /** Goes to the next photograph of the film, or back. */
  step: (by: number) => void;
  pause: (paused: boolean) => void;
  replay: () => void;
  dispose: () => void;
};

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (value: number, from: number, to: number) => {
  const x = clamp((value - from) / (to - from), 0, 1);
  return x * x * (3 - 2 * x);
};
const wrap = (value: number, size: number) =>
  value - size * Math.floor(value / size + 0.5);

const pose = (): Pose => ({
  x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, w: 1, h: 1, cx: 0, cy: 0, cw: 1, ch: 1, light: 0,
});

/** The page's background as three understands it: it cannot read lab() or oklch(). */
function pageColour() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(document.body).backgroundColor;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}

async function readPhoto(blob: Blob) {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = LAYER_WIDTH;
  canvas.height = LAYER_HEIGHT;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(bitmap, 0, 0, LAYER_WIDTH, LAYER_HEIGHT);
  bitmap.close();
  const { data } = context.getImageData(0, 0, LAYER_WIDTH, LAYER_HEIGHT);
  const grey = new Uint8Array(LAYER_WIDTH * LAYER_HEIGHT);
  for (let i = 0; i < grey.length; i++) grey[i] = data[i * 4];
  return grey;
}

export function createWallStage({
  canvas,
  photos,
  onHover,
  onOpen,
  onDrag,
  onPullBack,
  onShot,
}: Options): WallStage {
  const root = document.documentElement;
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(pageColour(), 1);
  const camera = new PerspectiveCamera(FOV, 1, 1, 20000);
  const world = new Scene();

  const pixels = new Uint8Array(LAYER_WIDTH * LAYER_HEIGHT * photos.length).fill(10);
  const texture = new DataArrayTexture(pixels, LAYER_WIDTH, LAYER_HEIGHT, photos.length);
  texture.format = RedFormat;
  texture.type = UnsignedByteType;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uPhotos: { value: texture }, uBlur: { value: 0 } },
  });
  const box = new BoxGeometry(1, 1, 1);
  const mesh = new Mesh<InstancedBufferGeometry, ShaderMaterial>(undefined, material);
  mesh.frustumCulled = false;
  world.add(mesh);

  let tiles: Tile[] = [];
  let attributes: Record<"aPlace" | "aTurn" | "aSize" | "aCrop" | "aLook", InstancedBufferAttribute>;
  let portrait: boolean | null = null;

  const view = { w: 1, h: 1, top: 0, distance: 1 };
  /** One cell of the wall, and the size after which the wall repeats. */
  const grid = { cell: 1, w: 1, h: 1 };
  let scene: SceneName = "far";
  let started = false;
  /** True once the wall has gone dark and there is nothing left to draw. */
  let asleep = false;
  let disposed = false;
  let sharpening = false;
  let sharpenTimer = 0;
  /** The photograph just clicked, while the rest of the wall goes dark around it. */
  let opening: number | null = null;
  let openingTimer = 0;

  const pan = { x: 0, y: 0, goalX: 0, goalY: 0, vx: 0, vy: 0 };
  const rig = { tiltX: 0, tiltY: 0, back: 0 };
  /** The camera: what it looks at, and from how far; 1 is where the wall fits the page. */
  const eye = { x: 0, y: 0, z: 0, far: 1 };
  /** How out of focus the lens is. */
  const focus = material.uniforms.uBlur as { value: number };
  /** The first photograph, lit alone, and how far the light has spread from it. */
  const first = { tile: null as Tile | null, own: 0, spread: 0 };
  let opener: gsap.core.Timeline | null = null;
  const film = { index: 0, tile: null as Tile | null, ambient: 0, over: false, paused: false };
  let take: gsap.core.Timeline | null = null;
  const sharp = new Set<number>();
  /** Sideways way of a finger over the film. */
  let swept = 0;
  const pointer = { x: 0, y: 0, inside: false, pull: 0 };
  let dragging = false;
  /** Pixels moved since the last press. */
  let travelled = 0;
  let touchedAt = -Infinity;
  /** Last turn of the wheel. */
  let movedAt = -Infinity;
  let hovered: Tile | null = null;
  let announced: number | null = null;
  let pinned: number | null = null;

  function compose() {
    const next = view.h > view.w;
    if (next === portrait) return;
    portrait = next;
    const { cols, rows, blocks } = composeWall(photos, next);
    // The composition twice in each direction, so its edge never comes on screen.
    tiles = [0, 1, 2, 3].flatMap((copy) =>
      blocks.map((block, i) => {
        const seed = ((i * 0.6180339 + copy * 0.37) % 1 + 1) % 1;
        return {
          ...block,
          x: block.x + (copy % 2) * cols,
          y: block.y + (copy >> 1) * rows,
          seed,
          relief: block.whole ? 0.35 : (i * 0.7548776) % 1,
          from: pose(),
          now: pose(),
          p: 1,
          lift: 0,
          glow: 1,
        };
      })
    );
    grid.w = cols * 2;
    grid.h = rows * 2;

    mesh.geometry?.dispose();
    const geometry = new InstancedBufferGeometry();
    geometry.index = box.index;
    geometry.setAttribute("position", box.getAttribute("position"));
    geometry.setAttribute("normal", box.getAttribute("normal"));
    const attribute = (size: number) =>
      new InstancedBufferAttribute(new Float32Array(tiles.length * size), size).setUsage(DynamicDrawUsage);
    attributes = {
      aPlace: attribute(3),
      aTurn: attribute(3),
      aSize: attribute(3),
      aCrop: attribute(4),
      aLook: attribute(3),
    };
    for (const [name, value] of Object.entries(attributes)) geometry.setAttribute(name, value);
    mesh.geometry = geometry;
  }

  function measure() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR));
    renderer.setSize(rect.width, rect.height, false);
    const before = grid.cell;
    view.w = rect.width;
    view.h = rect.height;
    // At this distance one unit of the world is one pixel of the page.
    view.distance = view.h / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = view.w / view.h;
    camera.updateProjectionMatrix();
    compose();
    grid.cell = portrait
      ? Math.max(view.w / 7, view.h / 14)
      : Math.max(view.w / 15, view.h / 9.4);
    pan.x = pan.goalX = pan.x * (grid.cell / before);
    pan.y = pan.goalY = pan.y * (grid.cell / before);
    if (started) {
      if (scene === "film" && !film.over) shoot(film.index, true);
      frame(0, true);
    }
  }

  // --- Where each block belongs ---------------------------------------------

  function setCrop(out: Pose, crop: Crop) {
    out.cx = crop.x;
    out.cy = crop.y;
    out.cw = crop.w;
    out.ch = crop.h;
  }

  function onWall(tile: Tile, out: Pose, time: number) {
    const { cell } = grid;
    const speed = Math.hypot(pan.vx, pan.vy);
    // Blocks follow the hand at slightly different speeds, like loose masonry.
    const lag = 0.012 + tile.seed * 0.04;
    const x = wrap((tile.x + tile.w / 2) * cell + pan.x, grid.w * cell) - clamp(pan.vx * lag, -cell, cell);
    const y = wrap(-(tile.y + tile.h / 2) * cell + pan.y, grid.h * cell) - clamp(pan.vy * lag, -cell, cell);

    // The wall curves around the viewer.
    const reach = Math.max(view.w, view.h) / 2;
    const bend = view.distance * 0.15;
    const nx = x / reach;
    const ny = y / reach;

    const dx = x - pointer.x;
    const dy = y - pointer.y;
    const near = Math.exp(-(dx * dx + dy * dy) / (2 * (cell * 1.7) ** 2)) * pointer.pull;

    const gap = Math.max(2, cell * 0.045);
    out.x = x;
    out.y = y;
    out.z =
      bend * (nx * nx + ny * ny) +
      tile.relief * cell * 0.34 +
      Math.sin(time * 0.5 + tile.seed * 40) * cell * 0.02 +
      near * cell * 0.5 +
      tile.lift * cell * 0.75 -
      Math.min(speed * 0.05, cell) * tile.seed;
    out.ry = -Math.atan((2 * bend * nx) / reach) + clamp(pan.vx * 0.00022, -0.7, 0.7) * (0.35 + tile.seed) + (dx / cell) * near * 0.1;
    out.rx = Math.atan((2 * bend * ny) / reach) - clamp(pan.vy * 0.00022, -0.7, 0.7) * (0.35 + tile.seed) - (dy / cell) * near * 0.1;
    out.rz = 0;
    const grow = 1 + tile.lift * 0.05;
    out.w = (tile.w * cell - gap) * grow;
    out.h = (tile.h * cell - gap) * grow;
    setCrop(out, tile.crop);
    out.light =
      (tile.whole ? 1 : DETAIL_LIGHT) *
      tile.glow *
      (1 - 0.6 * smooth(Math.hypot(nx, ny), 0.6, 1.25));
  }

  function farAway(tile: Tile, out: Pose, time: number) {
    onWall(tile, out, time);
    out.z -= view.distance * 0.7;
    out.light *= 0.16;
  }

  function aim(tile: Tile, out: Pose, time: number) {
    if (scene === "far") farAway(tile, out, time);
    else onWall(tile, out, time);
    if (scene === "hidden") out.light = 0;
  }

  // --- Camera ---------------------------------------------------------------

  /** Distance at which a block takes up to these parts of the page's width and height. */
  const framing = (tile: Tile, across: number, down: number) =>
    Math.max(
      (tile.w * grid.cell) / (view.w * across),
      (tile.h * grid.cell) / (view.h * down)
    );

  function restCamera(duration: number) {
    gsap.killTweensOf([eye, focus]);
    gsap.to(eye, { x: 0, y: 0, z: 0, far: 1, duration, ease: "power3.inOut" });
    gsap.to(focus, { value: 0, duration: duration * 0.6, ease: "power1.out" });
  }

  /** Whole copy of a photograph nearest to the middle, and its way there. */
  function closest(photo: number | null) {
    let best: { tile: Tile; x: number; y: number } | null = null;
    for (const tile of tiles) {
      if (!tile.whole || (photo !== null && tile.photo !== photo)) continue;
      const x = wrap((tile.x + tile.w / 2) * grid.cell + pan.x, grid.w * grid.cell);
      const y = wrap(-(tile.y + tile.h / 2) * grid.cell + pan.y, grid.h * grid.cell);
      if (!best || Math.hypot(x, y) < Math.hypot(best.x, best.y)) best = { tile, x, y };
    }
    return best;
  }

  /** Resolves once a photograph is sharp, or when waiting longer would show. */
  const whenSharp = (photo: number, patience: number) =>
    new Promise<void>((resolve) => {
      const since = performance.now();
      const look = () => {
        if (disposed || sharp.has(photo) || performance.now() - since > patience) resolve();
        else window.setTimeout(look, 40);
      };
      look();
    });

  /** Opens close to one photograph, in the dark, and pulls back to the whole wall. */
  function openOn(brief: boolean) {
    const lead = closest(null);
    if (!lead) return void onPullBack();
    const { tile } = lead;
    first.tile = tile;
    first.own = first.spread = 0;
    eye.x = tile.now.x;
    eye.y = tile.now.y;
    eye.z = tile.now.z;
    const near = framing(tile, 1.2, 1.25);
    eye.far = near;
    focus.value = brief ? 0 : 3.6;
    const line = gsap.timeline({
      onComplete: () => {
        first.tile = null;
        opener = null;
      },
    });
    opener = line;
    const hold = brief ? 0.2 : 1.35;
    const pull = brief ? 1.1 : 1.9;
    line
      .to(first, { own: 1, duration: brief ? 0.3 : 0.8, ease: "power1.out" }, 0)
      .to(eye, { far: near * 0.95, duration: hold, ease: "none" }, 0)
      .add(onPullBack, hold)
      .to(eye, { x: 0, y: 0, z: 0, far: 1, duration: pull, ease: "power3.inOut" }, hold)
      .to(first, { spread: 1, duration: pull * 0.8, ease: "power1.inOut" }, hold + pull * 0.2);
    // The lens finds its focus as soon as there is something sharp to look at.
    void whenSharp(tile.photo, PATIENCE).then(() => {
      if (first.tile === tile) gsap.to(focus, { value: 0, duration: 0.7, ease: "power2.inOut" });
    });
  }

  /** Whoever wants to get to the wall right away does. */
  function hurry() {
    opener?.timeScale(4);
  }

  function endOpening() {
    if (!opener) return;
    opener.kill();
    opener = null;
    first.tile = null;
    onPullBack();
  }

  /** Moves in on the block that was chosen; its page takes over on the way. */
  function pushIn(tile: Tile) {
    gsap.killTweensOf(eye);
    gsap.to(eye, {
      x: tile.now.x,
      y: tile.now.y,
      z: tile.now.z,
      far: Math.max(0.42, framing(tile, 0.95, 0.95)),
      duration: 1.15,
      ease: "power2.inOut",
    });
  }

  // --- Film -----------------------------------------------------------------

  function shoot(index: number, cut = false) {
    const next = closest(index);
    if (!next) return;
    take?.kill();
    gsap.killTweensOf([eye, focus]);
    const opens = film.tile === null;
    film.index = index;
    film.over = false;
    onShot({ photo: index, words: false });

    const { tile } = next;
    const from = { ...eye, panX: pan.x, panY: pan.y };
    const depth = (tile.relief * 0.34 + 0.75) * grid.cell;
    const far = framing(tile, 0.9, 0.7);
    // A little above the middle, to leave room for the words.
    const low = -view.h * far * (portrait ? 0.045 : 0.03);
    const way = { q: 0 };
    const move = () => {
      const { q } = way;
      const arch = Math.sin(Math.PI * q);
      pan.x = pan.goalX = from.panX - next.x * q;
      pan.y = pan.goalY = from.panY - next.y * q;
      eye.x = mix(from.x, 0, q);
      eye.y = mix(from.y, low, q);
      eye.z = mix(from.z, depth, q);
      // Steps back on the way, so the wall is seen going by.
      eye.far = mix(from.far, far, q) + arch * 0.42;
      film.ambient = arch;
      focus.value = opens ? 3.2 * (1 - q) : arch * 1.6;
      if (q > 0.4 || opens) film.tile = tile;
    };
    take = gsap.timeline({ paused: film.paused && !cut });
    if (cut) {
      way.q = 1;
      move();
    } else {
      take.to(way, { q: 1, duration: opens ? 1.9 : TRAVEL, ease: "power2.inOut", onUpdate: move });
    }
    take
      .add(() => onShot({ photo: index, words: true }), cut ? 0 : "-=0.35")
      .to(eye, { far: far * 0.93, duration: HOLD, ease: "sine.inOut" }, cut ? 0 : "-=0.1")
      .add(() => onShot({ photo: index, words: false }), "-=0.25")
      .add(() => (index + 1 < photos.length ? shoot(index + 1) : finish()));
    if (cut && film.paused) take.pause();
  }

  function finish() {
    film.over = true;
    film.tile = null;
    film.ambient = 0;
    gsap.to(eye, { far: 1.5, duration: 2.4, ease: "power2.inOut" });
    onShot("end");
  }

  function step(by: number) {
    if (scene !== "film") return;
    const next = film.over ? photos.length - 1 : film.index + by;
    if (film.over && by > 0) return;
    film.paused = false;
    if (next >= photos.length) {
      take?.kill();
      finish();
    } else {
      shoot(Math.max(0, next));
    }
  }

  function startFilm() {
    film.paused = film.over = false;
    film.tile = null;
    shoot(0);
  }

  function leaveFilm() {
    take?.kill();
    take = null;
    film.tile = null;
    film.ambient = 0;
  }

  // --- Changing scene -------------------------------------------------------

  function show(next: SceneName) {
    if (!started) return;
    clearTimeout(openingTimer);
    gsap.killTweensOf(tiles);
    const before = scene;
    endOpening();
    if (before === "film") leaveFilm();
    for (const tile of tiles) {
      Object.assign(tile.from, tile.now);
      if (before === "hidden") {
        tile.glow = 1;
        tile.lift = 0;
      }
      tile.p = 0;
    }
    scene = next;
    if (scene !== "hidden") sharpen();
    root.dataset.scene = scene;
    // Into a photograph the camera keeps going while the light goes out.
    if (next === "wall" || next === "far") restCamera(1.1);
    opening = null;
    setHovered(null);
    announce(null);
    pinned = null;
    // A mouse that is only resting there should not pick a photograph.
    pointer.inside = false;
    pan.goalX = pan.x;
    pan.goalY = pan.y;
    // To and from a photograph the wall only fades; it never moves.
    const fade = next === "hidden" || before === "hidden";
    gsap.to(tiles, {
      p: 1,
      duration: next === "hidden" ? 0.4 : 0.8,
      ease: fade ? "power1.inOut" : "power3.inOut",
    });
    if (next === "film") startFilm();
    // Drawn now, in the same frame the page changes, so nothing blinks.
    frame(0, true);
  }

  /** Average grey of a block, from 0 to 1. */
  function toneOf({ photo, crop }: Block) {
    const STEPS = 8;
    let sum = 0;
    for (let j = 0; j < STEPS; j++) {
      for (let i = 0; i < STEPS; i++) {
        const x = Math.floor((crop.x + (crop.w * (i + 0.5)) / STEPS) * (LAYER_WIDTH - 1));
        const y = Math.floor((crop.y + (crop.h * (j + 0.5)) / STEPS) * (LAYER_HEIGHT - 1));
        sum += pixels[(photo * LAYER_HEIGHT + y) * LAYER_WIDTH + x];
      }
    }
    return sum / (STEPS * STEPS * 255);
  }

  /** Opens where the most photographs are seen whole, the brighter the better. */
  function chooseOpening() {
    const spanX = (view.w / grid.cell / 2) * 0.96;
    const spanY = (view.h / grid.cell / 2) * 0.92;
    // How much of a block `size` wide is seen when its middle is `off` from ours.
    const seen = (off: number, size: number, span: number) =>
      clamp((span + size / 2 - Math.abs(off)) / size, 0, 1);
    const weights = tiles.map((tile) => (0.25 + toneOf(tile)) * tile.w * tile.h * (tile.whole ? 1 : 0.2));
    let best = { x: 0, y: 0, score: -1 };
    // The wall is two equal halves in each direction, so one of each is enough.
    for (let y = 0; y < grid.h / 2; y += 0.5) {
      for (let x = 0; x < grid.w / 2; x += 0.5) {
        let score = 0;
        tiles.forEach((tile, i) => {
          const visible =
            seen(wrap(tile.x + tile.w / 2 - x, grid.w), tile.w, spanX) *
            seen(wrap(tile.y + tile.h / 2 - y, grid.h), tile.h, spanY);
          // Cut photographs count for much less than whole ones.
          score += weights[i] * visible ** 4;
        });
        if (score > best.score) best = { x, y, score };
      }
    }
    pan.x = pan.goalX = -best.x * grid.cell;
    pan.y = pan.goalY = best.y * grid.cell;
  }

  function start(initial: SceneName, brief: boolean) {
    started = true;
    chooseOpening();
    scene = initial;
    root.dataset.scene = scene;
    const time = performance.now() / 1000;
    for (const tile of tiles) {
      aim(tile, tile.now, time);
      Object.assign(tile.from, tile.now);
      tile.p = 1;
      if (scene === "hidden" || scene === "wall") continue;
      tile.p = 0;
      tile.from.light = 0;
      gsap.to(tile, { p: 1, duration: 1.2, ease: "power1.inOut" });
    }
    if (scene === "wall") openOn(brief);
    if (scene === "film") shoot(0);
    last = performance.now();
    frame(0, true);
    raf = requestAnimationFrame(tick);
    if (scene === "hidden") sharpenTimer = window.setTimeout(sharpen, HEAD_START);
    else sharpen();
  }

  /** Replaces the tiny versions with the real photographs, those on screen first. */
  function sharpen() {
    if (sharpening) return;
    sharpening = true;
    clearTimeout(sharpenTimer);
    const nearest = photos.map(() => Infinity);
    for (const tile of tiles) {
      const x = wrap((tile.x + tile.w / 2) * grid.cell + pan.x, grid.w * grid.cell) / view.w;
      const y = wrap(-(tile.y + tile.h / 2) * grid.cell + pan.y, grid.h * grid.cell) / view.h;
      // Blur shows most on the large blocks.
      const distance = Math.hypot(x, y) + (tile.whole ? 0 : 0.35);
      nearest[tile.photo] = Math.min(nearest[tile.photo], distance);
    }
    const queue = photos.map((_, i) => i);
    const lead = scene === "film" ? 0 : closest(null)?.tile.photo;
    // The film shows them in order; the wall needs what is on screen.
    if (scene !== "film") {
      queue.sort((a, b) => Number(b === lead) - Number(a === lead) || nearest[a] - nearest[b]);
    }
    const work = async (count: number) => {
      while (count-- > 0 && queue.length && !disposed) {
        const i = queue.shift()!;
        try {
          const response = await fetch(photos[i].src);
          if (!response.ok) continue;
          const grey = await readPhoto(await response.blob());
          if (disposed) return;
          pixels.set(grey, i * LAYER_WIDTH * LAYER_HEIGHT);
          texture.addLayerUpdate(i);
          texture.needsUpdate = true;
          sharp.add(i);
        } catch {
          // The tiny version stays.
        }
      }
    };
    // The one the camera is looking at travels alone, so it arrives first.
    void work(1).then(() => {
      for (let i = 0; i < PARALLEL; i++) void work(Infinity);
    });
  }

  // --- Pointer --------------------------------------------------------------

  function setHovered(tile: Tile | null) {
    if (tile === hovered) return;
    hovered = tile;
    if (tile) canvas.dataset.cursor = "print";
    else canvas.removeAttribute("data-cursor");
  }

  /** Tells the page which photograph to name; null while there is none to read about. */
  function announce(photo: number | null) {
    if (photo === announced) return;
    announced = photo;
    onHover(photo);
  }

  const ray = new Vector3();

  /**
   * Nearest block under a point of the page, taking its turn into account.
   * Between two blocks it is the closest one, so the gaps are never dead.
   */
  function pick(px: number, py: number) {
    const { x: ox, y: oy, z: oz } = camera.position;
    ray.set((px / view.w) * 2 - 1, 1 - (py / view.h) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
    let best: Tile | null = null;
    let near = Infinity;
    let beside: Tile | null = null;
    let miss = grid.cell * 0.25;
    for (const tile of tiles) {
      const { x, y, z, rx, ry, w, h } = tile.now;
      const nx = Math.sin(ry) * Math.cos(rx);
      const ny = -Math.sin(rx);
      const nz = Math.cos(ry) * Math.cos(rx);
      const facing = ray.x * nx + ray.y * ny + ray.z * nz;
      if (facing > -1e-3) continue;
      const t = ((x - ox) * nx + (y - oy) * ny + (z - oz) * nz) / facing;
      if (t <= 0 || t >= near) continue;
      const hx = ox + ray.x * t - x;
      const hy = oy + ray.y * t - y;
      const outside = Math.max(
        Math.abs(hx) - (w / 2) * Math.cos(ry),
        Math.abs(hy) - (h / 2) * Math.cos(rx)
      );
      if (outside <= 0) {
        best = tile;
        near = t;
      } else if (outside < miss) {
        beside = tile;
        miss = outside;
      }
    }
    return best ?? beside;
  }

  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let mouseX = 0;
  let mouseY = 0;
  function onPointerMove(event: PointerEvent) {
    mouseX = event.clientX;
    mouseY = event.clientY;
    pointer.inside = event.pointerType === "mouse" ? event.target === canvas : dragging;
    if (event.pointerType === "mouse") pinned = null;
  }
  const onPointerOut = (event: MouseEvent) => {
    if (!event.relatedTarget) pointer.inside = false;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("mouseout", onPointerOut);

  /** Going somewhere else right after choosing a photograph gives up on it. */
  function cancelOpening(event: Event) {
    if (opening === null || event.target === canvas) return;
    clearTimeout(openingTimer);
    opening = null;
    restCamera(0.8);
  }
  window.addEventListener("click", cancelOpening, true);
  window.addEventListener("popstate", cancelOpening);
  window.addEventListener("keydown", hurry);

  const observer = Observer.create({
    target: canvas,
    type: "wheel,touch,pointer",
    dragMinimum: 5,
    preventDefault: true,
    onPress: (self) => {
      hurry();
      travelled = swept = 0;
      touchedAt = performance.now();
      mouseX = self.x ?? mouseX;
      mouseY = self.y ?? mouseY;
      pan.goalX = pan.x;
      pan.goalY = pan.y;
    },
    onDragStart: () => {
      if (scene !== "wall") return;
      dragging = true;
      canvas.dataset.dragging = "";
      onDrag();
    },
    onDrag: (self) => {
      touchedAt = performance.now();
      travelled += Math.abs(self.deltaX) + Math.abs(self.deltaY);
      swept += self.deltaX;
      if (scene !== "wall") return;
      mouseX = self.x ?? mouseX;
      mouseY = self.y ?? mouseY;
      pan.goalX += self.deltaX * 1.25;
      pan.goalY -= self.deltaY * 1.25;
    },
    onDragEnd: (self) => {
      if (scene === "film" && Math.abs(swept) > 40) step(swept < 0 ? 1 : -1);
      if (scene !== "wall") return;
      dragging = false;
      delete canvas.dataset.dragging;
      // A throw keeps going and comes to rest on its own.
      pan.goalX += clamp(self.velocityX, -5000, 5000) * 0.24;
      pan.goalY -= clamp(self.velocityY, -5000, 5000) * 0.24;
    },
    onWheel: (self) => {
      hurry();
      if (scene !== "wall") {
        // One turn of the wheel is one photograph, however long the turn.
        if (scene === "film" && performance.now() - movedAt > 260 && Math.abs(self.deltaY) > 4) {
          step(self.deltaY > 0 ? 1 : -1);
        }
        movedAt = performance.now();
        return;
      }
      touchedAt = movedAt = performance.now();
      onDrag();
      pan.goalX -= self.deltaX * 1.3;
      pan.goalY += self.deltaY * 1.3;
    },
    onClick: (self) => {
      // Letting go of a drag is also a click for the browser, but not for us.
      if (scene === "film" && travelled <= 6) step(1);
      if (scene !== "wall" || travelled > 6 || opening !== null || opener) return;
      const tile = pick(self.x ?? mouseX, self.y ?? mouseY);
      if (!tile) return;
      setHovered(tile);
      const { photo } = tile;
      opening = photo;
      pan.goalX = pan.x;
      pan.goalY = pan.y;
      pushIn(tile);
      openingTimer = window.setTimeout(() => onOpen(photo), OPENING);
    },
  });

  // --- Every frame ----------------------------------------------------------

  /** In the film one photograph is lit, its pieces barely, and the rest is night. */
  function filmGlow(tile: Tile) {
    if (tile === film.tile) return 1;
    if (film.over) return 0;
    const own = film.tile !== null && tile.photo === film.tile.photo;
    return (own ? 0.2 : 0.045) + film.ambient * 0.22;
  }

  /** The light goes out from the first photograph over the wall. */
  function firstLight(tile: Tile) {
    if (tile === first.tile) return first.own;
    const { x, y } = first.tile!.now;
    const way = Math.hypot(tile.now.x - x, tile.now.y - y) / Math.hypot(view.w, view.h);
    return smooth(first.spread * 1.7 - way, 0, 0.6);
  }

  const goal = pose();
  let last = 0;
  let raf = 0;
  let visible = 0;

  function frame(dt: number, force = false) {
    const time = performance.now() / 1000;
    const resting = tiles.every((tile) => tile.p === 1);

    if (dt > 0) {
      const idle = performance.now() - touchedAt > 1600 && !dragging;
      if (idle && scene !== "hidden" && scene !== "film" && !opener && opening === null && !(scene === "wall" && hovered)) {
        pan.goalX -= DRIFT * dt;
        pan.goalY += DRIFT * 0.35 * dt;
      }
      const follow = 1 - Math.exp(-dt * (dragging ? 16 : 5.5));
      const stepX = (pan.goalX - pan.x) * follow;
      const stepY = (pan.goalY - pan.y) * follow;
      pan.x += stepX;
      pan.y += stepY;
      const settle = 1 - Math.exp(-dt * 12);
      pan.vx += (stepX / dt - pan.vx) * settle;
      pan.vy += (stepY / dt - pan.vy) * settle;

      const ease = 1 - Math.exp(-dt * 7);
      pointer.x += (mouseX - view.w / 2 - pointer.x) * ease;
      pointer.y += (view.h / 2 - mouseY - pointer.y) * ease;
      const pull = pointer.inside && scene === "wall" ? 1 : 0;
      pointer.pull += (pull - pointer.pull) * ease;
      const tilt = fine.matches ? 1 - Math.exp(-dt * 2.5) : 0;
      rig.tiltX += ((mouseX / view.w) * 2 - 1 - rig.tiltX) * tilt;
      rig.tiltY += ((mouseY / view.h) * 2 - 1 - rig.tiltY) * tilt;
      const back = Math.min(0.3, Math.hypot(pan.vx, pan.vy) * 0.00009);
      rig.back += (back - rig.back) * (1 - Math.exp(-dt * 5));
    }

    // Closer up, the same movement of the hand moves the camera less.
    const tiltX = rig.tiltX * view.distance * 0.055 * Math.min(1, eye.far);
    const tiltY = -rig.tiltY * view.distance * 0.045 * Math.min(1, eye.far);
    camera.position.set(
      eye.x + tiltX,
      eye.y + tiltY,
      eye.z + view.distance * eye.far * (1 + rig.back)
    );
    camera.lookAt(eye.x + tiltX * 0.35, eye.y + tiltY * 0.35, eye.z);

    const { aPlace, aTurn, aSize, aCrop, aLook } = attributes;
    const lead = opening ?? hovered?.photo ?? pinned;
    const glowEase = dt > 0 ? 1 - Math.exp(-dt * (scene === "film" ? 5 : 9)) : 0;
    visible = 0;

    for (const tile of tiles) {
      const related = lead === null || tile.photo === lead;
      const glow = scene === "film" ? filmGlow(tile) : scene !== "wall" || lead === null ? 1 : related ? 1.5 : opening === null ? 0.36 : 0.05;
      tile.glow += (Math.min(glow, tile.whole ? 1 : 1 / DETAIL_LIGHT) - tile.glow) * glowEase;
      tile.lift += (((scene === "film" && tile === film.tile) || scene === "wall" && (tile === hovered || (pinned !== null && related && tile.whole)) ? 1 : 0) - tile.lift) * glowEase;

      aim(tile, goal, time);
      const { from, now, p } = tile;
      if (p === 1) {
        Object.assign(now, goal);
      } else {
        for (const key in now) {
          const k = key as keyof Pose;
          now[k] = mix(from[k], goal[k], p);
        }
      }

      if (first.tile) now.light *= firstLight(tile);
      if (now.light < 0.004) continue;
      const i = visible++;
      aPlace.setXYZ(i, now.x, now.y, now.z);
      aTurn.setXYZ(i, now.rx, now.ry, now.rz);
      aSize.setXYZ(i, now.w, now.h, grid.cell * 0.42);
      aCrop.setXYZW(i, now.cx, now.cy, now.cw, now.ch);
      aLook.setXYZ(i, tile.photo, now.light, tile.seed);
    }

    if (dt > 0 && scene === "wall" && resting && opening === null && !opener) {
      const canHover = pointer.inside && !dragging && fine.matches;
      if (canHover) setHovered(pick(mouseX, mouseY));
      else if (hovered) setHovered(null);
    }

    if (dt > 0) {
      // The words wait for the wall to stop: under a moving wall they would never settle.
      const still =
        !dragging &&
        !opener &&
        performance.now() - movedAt > SETTLE &&
        Math.hypot(pan.vx, pan.vy) < STILL_SPEED;
      announce(scene === "wall" && still ? lead : null);
    }

    // The last frame, already dark, is drawn once and then left alone.
    if (scene === "hidden" && resting) {
      if (asleep && !force) return;
      asleep = true;
    } else {
      asleep = false;
    }
    mesh.geometry.instanceCount = visible;
    for (const attribute of Object.values(attributes)) attribute.needsUpdate = true;
    renderer.render(world, camera);
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    frame(dt);
  }

  const resize = new ResizeObserver(measure);
  resize.observe(canvas);
  measure();

  const ready = Promise.allSettled(photos.map((photo) => photo.preview.then(readPhoto))).then((results) => {
    if (disposed) return;
    if (results.every((result) => result.status === "rejected")) throw new Error("no photograph loaded");
    results.forEach((result, i) => {
      if (result.status === "fulfilled") pixels.set(result.value, i * LAYER_WIDTH * LAYER_HEIGHT);
    });
    texture.needsUpdate = true;
    renderer.initTexture(texture);
  });

  return {
    ready,
    start,
    show,
    reveal(photo) {
      if (scene !== "wall") return;
      pinned = photo;
      if (photo === null) return;
      let best: Tile | null = null;
      for (const tile of tiles) {
        if (!tile.whole || tile.photo !== photo) continue;
        if (!best || Math.hypot(tile.now.x, tile.now.y) < Math.hypot(best.now.x, best.now.y)) best = tile;
      }
      if (!best) return;
      touchedAt = performance.now();
      pan.goalX = pan.x - best.now.x;
      pan.goalY = pan.y - best.now.y;
    },
    nudge(x, y) {
      if (scene !== "wall") return;
      touchedAt = performance.now();
      pinned = null;
      setHovered(null);
      pan.goalX -= x * grid.cell * 2;
      pan.goalY += y * grid.cell * 2;
    },
    step,
    pause(paused) {
      film.paused = paused;
      take?.paused(paused);
    },
    replay: startFilm,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      gsap.killTweensOf(tiles);
      gsap.killTweensOf([eye, focus]);
      opener?.kill();
      take?.kill();
      clearTimeout(openingTimer);
      clearTimeout(sharpenTimer);
      observer.kill();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mouseout", onPointerOut);
      window.removeEventListener("click", cancelOpening, true);
      window.removeEventListener("popstate", cancelOpening);
      window.removeEventListener("keydown", hurry);
      root.removeAttribute("data-scene");
      mesh.geometry.dispose();
      box.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
