export const REMINDER_JOB_NAME = 'watering-reminders';
export const DEFAULT_REMINDER_HOUR = 8;
export const DEFAULT_REMINDER_TIMEZONE = 'Europe/Paris';

// A round that outlives this is logged as failed, but stays "running" (and so
// blocks the next tick) until it really ends.
export const REMINDER_TIMEOUT_MS = 30 * 60 * 1000;

// Users are reminded a batch at a time: every one of them costs several queries
// and pushes, and all at once would drain the connection pool for the whole app.
export const USERS_PER_BATCH = 20;
