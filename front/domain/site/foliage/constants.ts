import type { Corner, Drifter, Scatter } from './foliage.type';

// `rotate` aims the blade at the centre (from each shape's natural orientation);
// `tx/ty` (% of the leaf) push it toward its corner so the stem bleeds off the edge.
export const CORNERS: Corner[] = [
  // One clear silhouette per zone, asymmetric on purpose (fern at BL, two
  // off-corner accents) for a looser feel; see STEM in shapes.ts for the sway pivot.
  { shape: 'monstera', pos: 'top-0 left-0', rotate: -45, scale: 0.78, tx: -36, ty: -36, sway: 7 },
  { shape: 'monstera', pos: 'top-0 right-0', rotate: 45, scale: 0.74, tx: 36, ty: -36, sway: 8 },
  {
    shape: 'monstera',
    pos: 'bottom-0 right-0',
    rotate: 135,
    scale: 0.78,
    tx: 36,
    ty: 36,
    sway: 7.5,
  },
  { shape: 'fern', pos: 'bottom-0 left-0', rotate: 90, scale: 0.56, tx: -38, ty: 38, sway: 9 },
  // Accents only on the WIDE top/bottom edges, mid-span — the short left/right
  // edges are filled by the corners, so an accent there always overlaps them.
  { shape: 'monstera', pos: 'top-0 left-[52%]', rotate: 0, scale: 0.38, tx: 0, ty: -36, sway: 6.5 },
  { shape: 'leaf', pos: 'bottom-0 left-[44%]', rotate: 0, scale: 0.48, tx: 0, ty: 36, sway: 7 },
];

// `arc` (px) bows the path vertically mid-crossing (curved trajectory);
// negative delays spread the leaves across the scene at first paint.
export const DRIFTERS: Drifter[] = [
  {
    shape: 'monstera',
    top: '16%',
    size: 32,
    duration: 66,
    delay: -4,
    opacity: 0.14,
    rotate: 12,
    arc: 120,
  },
  {
    shape: 'leaf',
    top: '40%',
    size: 22,
    duration: 72,
    delay: -34,
    opacity: 0.13,
    rotate: 190,
    arc: 140,
  },
  {
    shape: 'fern',
    top: '64%',
    size: 28,
    duration: 76,
    delay: -18,
    opacity: 0.12,
    rotate: 200,
    arc: -120,
  },
  {
    shape: 'monstera',
    top: '84%',
    size: 26,
    duration: 60,
    delay: -46,
    opacity: 0.14,
    rotate: 18,
    arc: -100,
  },
];

// Each leaf is turned so its natural blade points toward the centre from its
// edge, with a few degrees of jitter so they don't line up. Static, low opacity.
export const SCATTER: Scatter[] = [
  // Top edge — blade points DOWN
  { shape: 'leaf', top: '0%', left: '24%', size: 96, rotate: 172, opacity: 0.07 },
  { shape: 'fern', top: '0%', left: '63%', size: 88, rotate: 232, opacity: 0.06 },
  { shape: 'monstera', top: '0%', left: '83%', size: 78, rotate: -8, opacity: 0.06 },
  // Bottom edge — blade points UP
  { shape: 'monstera', top: '100%', left: '33%', size: 116, rotate: 184, opacity: 0.05 },
  { shape: 'leaf', top: '100%', left: '60%', size: 92, rotate: -6, opacity: 0.07 },
  { shape: 'fern', top: '100%', left: '78%', size: 96, rotate: 50, opacity: 0.06 },
  // Left edge — blade points RIGHT
  { shape: 'leaf', top: '38%', left: '0%', size: 90, rotate: 96, opacity: 0.07 },
  { shape: 'fern', top: '66%', left: '0%', size: 104, rotate: 132, opacity: 0.06 },
  // Right edge — blade points LEFT
  { shape: 'monstera', top: '32%', left: '100%', size: 92, rotate: 84, opacity: 0.06 },
  { shape: 'leaf', top: '61%', left: '100%', size: 84, rotate: 274, opacity: 0.07 },
];
