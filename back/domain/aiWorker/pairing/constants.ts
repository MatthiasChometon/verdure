// How long a pairing code stays valid once the worker has opened it.
export const PAIRING_TTL_MS = 10 * 60 * 1000;

// A hostname is at most 253 characters; the worker sends its own as the label.
export const LABEL_MAX_LENGTH = 255;
