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
const OPENING = 520;
/** Sharp photographs fetched at the same time. */
const PARALLEL = 4;
/** Head start of a page's own images over the wall behind them, in milliseconds. */
const HEAD_START = 2500;

/**
 * What the wall is doing.
 * wall: dense, endless, draggable. hidden: faded out, while the page shows its
 * own photographs. far: a dim presence behind text.
 */
export type SceneName = "wall" | "hidden" | "far";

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
};

export type WallStage = {
  ready: Promise<void>;
  start: (scene: SceneName) => void;
  show: (scene: SceneName) => void;
  /** Brings a photograph to the middle of the wall, for keyboard users. */
  reveal: (photo: number | null) => void;
  nudge: (x: number, y: number) => void;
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
    uniforms: { uPhotos: { value: texture } },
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

  // --- Changing scene -------------------------------------------------------

  function show(next: SceneName) {
    if (!started) return;
    clearTimeout(openingTimer);
    gsap.killTweensOf(tiles);
    const before = scene;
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

  function start(first: SceneName) {
    started = true;
    chooseOpening();
    scene = first;
    root.dataset.scene = scene;
    const time = performance.now() / 1000;
    for (const tile of tiles) {
      aim(tile, tile.now, time);
      Object.assign(tile.from, tile.now);
      tile.p = 1;
      if (scene === "hidden") continue;
      // Blocks come from behind the viewer and close the wall in front of them.
      const distance = Math.hypot(tile.now.x, tile.now.y) / (Math.hypot(view.w, view.h) / 2);
      tile.p = 0;
      if (scene === "wall") {
        tile.from.x *= 1.5;
        tile.from.y *= 1.5;
        tile.from.z = view.distance * (1.05 + tile.seed * 0.6);
        tile.from.rx += (tile.seed - 0.5) * 2.4;
        tile.from.ry += (0.5 - tile.seed) * 3.4;
      } else {
        tile.from.light = 0;
      }
      gsap.to(tile, {
        p: 1,
        duration: 1.25,
        delay: Math.min(1.4, distance) * 0.3 + tile.seed * 0.18,
        ease: "expo.out",
      });
    }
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
    const queue = photos.map((_, i) => i).sort((a, b) => nearest[a] - nearest[b]);
    const work = async () => {
      for (let i = queue.shift(); i !== undefined && !disposed; i = queue.shift()) {
        try {
          const response = await fetch(photos[i].src);
          if (!response.ok) continue;
          const grey = await readPhoto(await response.blob());
          if (disposed) return;
          pixels.set(grey, i * LAYER_WIDTH * LAYER_HEIGHT);
          texture.addLayerUpdate(i);
          texture.needsUpdate = true;
        } catch {
          // The tiny version stays.
        }
      }
    };
    for (let i = 0; i < PARALLEL; i++) void work();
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
  }
  window.addEventListener("click", cancelOpening, true);
  window.addEventListener("popstate", cancelOpening);

  const observer = Observer.create({
    target: canvas,
    type: "wheel,touch,pointer",
    dragMinimum: 5,
    preventDefault: true,
    onPress: (self) => {
      travelled = 0;
      touchedAt = performance.now();
      mouseX = self.x ?? mouseX;
      mouseY = self.y ?? mouseY;
      pan.goalX = pan.x;
      pan.goalY = pan.y;
    },
    onDragStart: () => {
      dragging = true;
      canvas.dataset.dragging = "";
      onDrag();
    },
    onDrag: (self) => {
      touchedAt = performance.now();
      travelled += Math.abs(self.deltaX) + Math.abs(self.deltaY);
      mouseX = self.x ?? mouseX;
      mouseY = self.y ?? mouseY;
      pan.goalX += self.deltaX * 1.25;
      pan.goalY -= self.deltaY * 1.25;
    },
    onDragEnd: (self) => {
      dragging = false;
      delete canvas.dataset.dragging;
      // A throw keeps going and comes to rest on its own.
      pan.goalX += clamp(self.velocityX, -5000, 5000) * 0.24;
      pan.goalY -= clamp(self.velocityY, -5000, 5000) * 0.24;
    },
    onWheel: (self) => {
      touchedAt = movedAt = performance.now();
      onDrag();
      pan.goalX -= self.deltaX * 1.3;
      pan.goalY += self.deltaY * 1.3;
    },
    onClick: (self) => {
      // Letting go of a drag is also a click for the browser, but not for us.
      if (scene !== "wall" || travelled > 6 || opening !== null) return;
      const tile = pick(self.x ?? mouseX, self.y ?? mouseY);
      if (!tile) return;
      setHovered(tile);
      const { photo } = tile;
      opening = photo;
      pan.goalX = pan.x;
      pan.goalY = pan.y;
      openingTimer = window.setTimeout(() => onOpen(photo), OPENING);
    },
  });

  // --- Every frame ----------------------------------------------------------

  const goal = pose();
  let last = 0;
  let raf = 0;
  let visible = 0;

  function frame(dt: number, force = false) {
    const time = performance.now() / 1000;
    const resting = tiles.every((tile) => tile.p === 1);

    if (dt > 0) {
      const idle = performance.now() - touchedAt > 1600 && !dragging;
      if (idle && scene !== "hidden" && opening === null && !(scene === "wall" && hovered)) {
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

    camera.position.set(
      rig.tiltX * view.distance * 0.055,
      -rig.tiltY * view.distance * 0.045,
      view.distance * (1 + rig.back)
    );
    camera.lookAt(
      camera.position.x * 0.35,
      camera.position.y * 0.35,
      0
    );

    const { aPlace, aTurn, aSize, aCrop, aLook } = attributes;
    const lead = opening ?? hovered?.photo ?? pinned;
    const glowEase = dt > 0 ? 1 - Math.exp(-dt * 9) : 0;
    visible = 0;

    for (const tile of tiles) {
      const related = lead === null || tile.photo === lead;
      const glow = scene !== "wall" || lead === null ? 1 : related ? 1.5 : opening === null ? 0.36 : 0.05;
      tile.glow += (Math.min(glow, tile.whole ? 1 : 1 / DETAIL_LIGHT) - tile.glow) * glowEase;
      tile.lift += ((scene === "wall" && (tile === hovered || (pinned !== null && related && tile.whole)) ? 1 : 0) - tile.lift) * glowEase;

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

      if (now.light < 0.004) continue;
      const i = visible++;
      aPlace.setXYZ(i, now.x, now.y, now.z);
      aTurn.setXYZ(i, now.rx, now.ry, now.rz);
      aSize.setXYZ(i, now.w, now.h, grid.cell * 0.42);
      aCrop.setXYZW(i, now.cx, now.cy, now.cw, now.ch);
      aLook.setXYZ(i, tile.photo, now.light, tile.seed);
    }

    if (dt > 0 && scene === "wall" && resting && opening === null) {
      const canHover = pointer.inside && !dragging && fine.matches;
      if (canHover) setHovered(pick(mouseX, mouseY));
      else if (hovered) setHovered(null);
    }

    if (dt > 0) {
      // The words wait for the wall to stop: under a moving wall they would never settle.
      const still =
        !dragging &&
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
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      gsap.killTweensOf(tiles);
      clearTimeout(openingTimer);
      clearTimeout(sharpenTimer);
      observer.kill();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mouseout", onPointerOut);
      window.removeEventListener("click", cancelOpening, true);
      window.removeEventListener("popstate", cancelOpening);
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
