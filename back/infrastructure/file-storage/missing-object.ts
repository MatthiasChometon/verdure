// The S3 driver lets the SDK's "no such key" error through; both drivers mean "not stored".
export const isMissingObject = (error: unknown): boolean =>
  error instanceof Error &&
  (error.name === 'NoSuchKey' || error.name === 'NotFound');
