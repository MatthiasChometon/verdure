// The failure reasons the back reports and the UI can act on (offer a personal
// Pl@ntNet key, or the user's own PC). Anything else is a plain failure.
export const IDENTIFY_FAIL_REASONS = ['quota', 'limit', 'not-configured'] as const;

// How the identification and diagnosis jobs are polled.
export const IDENTIFY_POLLING = {
  intervalMs: 800,
  // Cover a cold worker start (ComfyUI + model load) — ~3 minutes.
  maxPolls: 200,
} as const;

export const DIAGNOSIS_POLLING = {
  intervalMs: 800,
  // Cover a cold worker start (ComfyUI + vision model load) plus a longer
  // generation than a plain identify — ~3 minutes.
  maxPolls: 220,
} as const;

// Downscaled hard: full-res photos (several MB/~12MP) are what make recognition
// slow and can exhaust an 8 GB GPU; 1024px is ample. The saved photo downscales separately.
export const IDENTIFY_MAX_SIDE = 1024;

export const IDENTIFY_MODE_STORAGE_KEY = 'verdure-identify-mode';
