export type Shape = { viewBox: string; d: string };
export type ShapeName = 'monstera' | 'leaf' | 'fern';

export type Corner = {
  shape: ShapeName;
  pos: string;
  rotate: number;
  scale: number;
  tx: number;
  ty: number;
  sway: number;
};

export type Drifter = {
  shape: ShapeName;
  top: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  rotate: number;
  arc: number;
};

export type Scatter = {
  shape: ShapeName;
  top: string;
  left: string;
  size: number;
  rotate: number;
  opacity: number;
};
