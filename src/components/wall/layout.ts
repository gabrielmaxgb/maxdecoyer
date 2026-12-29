import type { Detail } from "@/lib/photos";

/** Part of a photograph, as fractions from its top left corner. */
export type Crop = { x: number; y: number; w: number; h: number };

/** A block of the wall. Position and size are in cells. */
export type Block = {
  photo: number;
  whole: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  crop: Crop;
};

export type WallPhoto = {
  src: string;
  /** A tiny version, already on its way, to open the wall with. */
  preview: Promise<Blob>;
  ratio: number;
  details?: Detail[];
};

const REGULAR: Detail[] = [
  [0.3, 0.25, 0.4],
  [0.7, 0.3, 0.36],
  [0.5, 0.5, 0.44],
  [0.28, 0.7, 0.36],
  [0.72, 0.74, 0.4],
  [0.5, 0.88, 0.4],
];

/** Small shapes and how often each one is tried first. */
const SHAPES = [
  { w: 2, h: 2, weight: 6 },
  { w: 2, h: 1, weight: 2 },
  { w: 1, h: 2, weight: 3 },
  { w: 1, h: 1, weight: 2 },
];

// Seeded, so everyone sees the same composition every time.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** Largest centred part of a photograph with the given aspect. */
function wholeCrop(ratio: number, aspect: number): Crop {
  const w = Math.min(1, aspect / ratio);
  const h = Math.min(1, ratio / aspect);
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

function detailCrop([cx, cy, size]: Detail, ratio: number, aspect: number): Crop {
  const w = Math.min(1, size * Math.sqrt(aspect));
  const h = Math.min(1, (w * ratio) / aspect);
  return {
    x: clamp(cx - w / 2, 0, 1 - w),
    y: clamp(cy - h / 2, 0, 1 - h),
    w,
    h,
  };
}

/**
 * Packs every photograph once, whole, and fills all the space between them with
 * details. The result repeats without a visible edge in both directions.
 */
export function composeWall(photos: WallPhoto[], portrait: boolean) {
  const next = random(11);
  const area = photos.length * 12 * 2.1;
  const cols = Math.max(portrait ? 9 : 15, Math.round(Math.sqrt(area * (portrait ? 0.66 : 1.5))));
  const rows = Math.max(portrait ? 14 : 10, Math.round(area / cols));
  const owner = new Int16Array(cols * rows).fill(-1);
  const at = (x: number, y: number) => ((y + rows) % rows) * cols + ((x + cols) % cols);
  const blocks: Block[] = [];

  /** Distance between two points of a wall that repeats. */
  const apart = (ax: number, ay: number, bx: number, by: number) => {
    const dx = Math.abs(ax - bx);
    const dy = Math.abs(ay - by);
    return Math.hypot(Math.min(dx, cols - dx), Math.min(dy, rows - dy));
  };

  const fits = (x: number, y: number, w: number, h: number) => {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) if (owner[at(x + i, y + j)] !== -1) return false;
    }
    return true;
  };
  const place = (block: Block) => {
    for (let j = 0; j < block.h; j++) {
      for (let i = 0; i < block.w; i++) owner[at(block.x + i, block.y + j)] = block.photo;
    }
    blocks.push(block);
  };

  // Whole photographs first, each as far as possible from the others.
  photos.forEach(({ ratio }, photo) => {
    const [w, h] = ratio > 1 ? [4, 3] : [3, 4];
    let best = { x: 0, y: 0, score: -1 };
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!fits(x, y, w, h)) continue;
        let near = Infinity;
        for (const other of blocks) {
          near = Math.min(
            near,
            apart(x + w / 2, y + h / 2, other.x + other.w / 2, other.y + other.h / 2)
          );
        }
        const score = Math.min(near, cols) + next() * 1.4;
        if (score > best.score) best = { x, y, score };
      }
    }
    if (best.score < 0) return;
    place({ photo, whole: true, x: best.x, y: best.y, w, h, crop: wholeCrop(ratio, w / h) });
  });

  // Then details, never beside another block of the same photograph if avoidable.
  const used = photos.map(() => 0);
  const shown = photos.map((photo) =>
    (photo.details ?? REGULAR).map((detail) => ({ detail, spots: [] as [number, number][] }))
  );

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (owner[at(x, y)] !== -1) continue;
      const shape = SHAPES.map((s) => ({ ...s, order: next() ** (1 / s.weight) }))
        .sort((a, b) => b.order - a.order)
        .find((s) => fits(x, y, s.w, s.h));
      if (!shape) continue;
      const { w, h } = shape;

      const beside = new Set<number>();
      for (let i = -1; i <= w; i++) beside.add(owner[at(x + i, y - 1)]).add(owner[at(x + i, y + h)]);
      for (let j = 0; j < h; j++) beside.add(owner[at(x - 1, y + j)]).add(owner[at(x + w, y + j)]);
      const photo = photos
        .map((_, i) => ({ i, score: used[i] + (beside.has(i) ? 100 : 0) + next() }))
        .sort((a, b) => a.score - b.score)[0].i;
      used[photo] += Math.sqrt(w * h);

      // The detail last seen farthest away. Between equals, wide ones go to the
      // bigger blocks, where they hold up better enlarged.
      const choice = shown[photo]
        .map((item) => ({
          item,
          score:
            Math.min(cols, ...item.spots.map(([sx, sy]) => apart(x, y, sx, sy))) +
            item.detail[2] * (w * h > 1 ? 1 : -1),
        }))
        .sort((a, b) => b.score - a.score)[0].item;
      choice.spots.push([x, y]);
      place({
        photo,
        whole: false,
        x,
        y,
        w,
        h,
        crop: detailCrop(choice.detail, photos[photo].ratio, w / h),
      });
    }
  }

  return { cols, rows, blocks };
}
