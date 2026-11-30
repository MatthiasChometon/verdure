export const WEBP = 'image/webp';
export const WEBP_QUALITY = 78;

// A shared host has little memory: refuse to decode a picture bigger than 40 megapixels (a
// decompression bomb, or a very large panorama) and read the pixels row by row.
export const MAX_INPUT_PIXELS = 40_000_000;
