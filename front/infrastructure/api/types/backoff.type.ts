export type BackoffOptions = {
  baseDelayMs: number;
  maxDelayMs: number;
  random: () => number;
};
