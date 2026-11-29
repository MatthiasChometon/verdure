// Not shared with the front's backoff helper (`front/infrastructure/api/utils`)
// on purpose: the back is its own deployable with no shared package, and the
// copy is ~20 lines.
export type RetryOptions = {
  /** Attempts in total, the first one included. */
  maxAttempts: number;
  /** Ceiling of the first retry's wait; doubles with each attempt. */
  baseDelayMs: number;
  /** No wait ever exceeds it, and a server asking for longer is not waited for. */
  maxDelayMs: number;
  /** Injected so a test can pin the jitter. */
  random: () => number;
  /** Injected so a test does not wait. */
  sleep: (ms: number) => Promise<void>;
};

/** What a caller says about a failure it wants retried. */
export type Transient = { retryAfterMs?: number | undefined };
