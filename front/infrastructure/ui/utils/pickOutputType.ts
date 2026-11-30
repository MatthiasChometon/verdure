// Older Safari could not encode WebP via canvas and silently fell back to PNG,
// so check first.
const canEncodeWebp = (): boolean => {
  try {
    return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    return false;
  }
};

// WebP when the browser can encode it (smaller than JPEG at equal quality),
// JPEG otherwise. Never PNG.
export const pickOutputType = (): string => (canEncodeWebp() ? 'image/webp' : 'image/jpeg');
