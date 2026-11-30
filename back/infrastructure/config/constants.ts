export const DEFAULT_PORT = 3000;

// The value the compose files ship for local use. It is public (it sits in this
// repository), so a server that signs sessions with it lets anyone mint a valid
// cookie.
export const PLACEHOLDER_JWT_SECRET = 'dev-jwt-secret-change-in-prod';

// Shorter than this is guessable by brute force; `openssl rand -hex 32` gives 64.
export const MIN_JWT_SECRET_LENGTH = 32;

// Same rule as `getOrThrow` (unset), plus the two values that cannot work empty:
// the connection string and the signing secret.
export const NEVER_EMPTY: ReadonlySet<string> = new Set([
  'DATABASE_URL',
  'JWT_SECRET',
]);

// Tuning knobs left unset in normal use. A typo ("30 per day", "0") used to fall
// back to the default silently through `Number(...) || default`; now it stops the boot.
export const OPTIONAL_POSITIVE_INTEGERS: readonly string[] = [
  'PLANTNET_SHARED_DAILY_LIMIT',
  'AI_WORKER_LONG_POLL_MS',
  'AI_WORKER_POLL_INTERVAL_MS',
  'AI_JOB_STALE_MS',
];
