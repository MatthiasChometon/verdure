export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;
export const ANNOUNCE_TIMEOUT_MS = 15_000;

// Caps only the emails sent, never what is saved (the row is kept either way).
// Shared rhythm for every slice announcing to admins; wording stays with the caller.
export const NOTICES_PER_HOUR = 3;
export const NOTICES_PER_DAY = 10;
