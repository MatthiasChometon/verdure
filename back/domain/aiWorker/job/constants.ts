import { RecognitionStatus } from './enum';

// A job that can still receive a result; done and failed are final.
export const ACTIVE_STATUSES: readonly RecognitionStatus[] = [
  RecognitionStatus.PENDING,
  RecognitionStatus.PROCESSING,
];

// Defaults of the worker long poll (AI_WORKER_LONG_POLL_MS, AI_WORKER_POLL_INTERVAL_MS).
// The hold is comfortably under a typical proxy idle kill; each reconnect also refreshes
// the "online" status.
export const WORKER_POLL_DEFAULTS = {
  holdMs: 25_000,
  intervalMs: 1_000,
} as const;

// The worker gives a job 400 s at most (ai/worker/app.py) and retries its report for a
// little longer: a job still `processing` after `staleAfterMs` lost its worker (killed, or
// the back was unreachable after the retries). With several workers for one user this
// threshold is what protects a job another worker is still running. `sweepEveryMs` is
// the period of the background sweep.
export const STALE_JOBS = {
  staleAfterMs: 15 * 60_000,
  sweepEveryMs: 5 * 60_000,
} as const;

// Default of PLANTNET_SHARED_DAILY_LIMIT: the daily cap of identifications per user on the
// shared Pl@ntNet key (users with their own key are exempt).
export const DEFAULT_SHARED_DAILY_LIMIT = 30;
