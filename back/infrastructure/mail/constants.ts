// Explicit ceilings, all under the 15 s a background side effect is allowed
// (ANNOUNCE_TIMEOUT_MS): a dead or silent SMTP server fails the send quickly
// instead of holding a socket until nodemailer's own (much longer) defaults.
export const SMTP_TIMEOUTS = {
  connectionTimeout: 5_000,
  greetingTimeout: 5_000,
  socketTimeout: 10_000,
} as const;
