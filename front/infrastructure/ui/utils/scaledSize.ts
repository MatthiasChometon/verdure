// The size an image takes once its longest side is brought down to `maxSide`
// (never enlarged), keeping its proportions.
export const scaledSize = (
  width: number,
  height: number,
  maxSide: number,
): { width: number; height: number } => {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};
