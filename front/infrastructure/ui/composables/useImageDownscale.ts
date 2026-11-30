import { DOWNSCALE_DEFAULT_QUALITY } from '../constants';
import { pickOutputType } from '../utils/pickOutputType';
import { scaledSize } from '../utils/scaledSize';

// mimeType lets a caller force JPEG (Pl@ntNet may reject WebP) instead of the
// WebP default. Returns the original untouched if it cannot be processed.
export const useImageDownscale = (
  source: Blob,
  maxSide: number,
  options: { quality?: number; mimeType?: string } = {},
): Promise<Blob> => {
  const quality = options.quality ?? DOWNSCALE_DEFAULT_QUALITY;
  const mimeType = options.mimeType ?? pickOutputType();
  return new Promise((resolve): void => {
    const url = URL.createObjectURL(source);
    const image = new Image();
    image.onload = (): void => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const size = scaledSize(image.width, image.height, maxSide);
      canvas.width = size.width;
      canvas.height = size.height;
      const context = canvas.getContext('2d');
      if (context === null) {
        resolve(source);
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob): void => resolve(blob ?? source), mimeType, quality);
    };
    image.onerror = (): void => {
      URL.revokeObjectURL(url);
      resolve(source);
    };
    image.src = url;
  });
};
