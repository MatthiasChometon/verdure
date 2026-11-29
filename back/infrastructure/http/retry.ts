import { isAxiosError } from 'axios';
import { RETRY_DEFAULTS, TRANSIENT_STATUSES } from './constants';
import type { RetryOptions, Transient } from './retry.type';

const DEFAULTS: RetryOptions = {
  ...RETRY_DEFAULTS,
  random: Math.random,
  sleep: (ms: number): Promise<void> =>
    new Promise((resolve): void => {
      setTimeout(resolve, ms);
    }),
};

export const isTransientStatus = (status: number): boolean =>
  TRANSIENT_STATUSES.has(status);

// `Retry-After` is either a number of seconds or an HTTP date.
export const retryAfterMs = (
  header: unknown,
  now: number = Date.now(),
): number | undefined => {
  if (typeof header !== 'string' || header.trim() === '') return undefined;

  if (/^\d+$/.test(header.trim())) return Number(header.trim()) * 1000;

  const date = Date.parse(header);
  return Number.isNaN(date) ? undefined : Math.max(0, date - now);
};

// Full jitter: anywhere between nothing and the exponential ceiling, so callers
// that failed together do not come back together.
export const backoffDelay = (
  attempt: number,
  {
    baseDelayMs,
    maxDelayMs,
    random,
  }: Pick<RetryOptions, 'baseDelayMs' | 'maxDelayMs' | 'random'>,
): number =>
  Math.floor(random() * Math.min(maxDelayMs, baseDelayMs * 2 ** attempt));

// Runs an idempotent operation again while it fails with a transient error.
// `classify` answers whether a failure is worth another try; anything else, and
// the last attempt's failure, is thrown as it came. Never wrap a call that has an
// effect the second time (a single-use code, a mail): the caller decides.
export const retryTransient = async <T>(
  operation: () => Promise<T>,
  classify: (error: unknown) => Transient | undefined,
  overrides: Partial<RetryOptions> = {},
): Promise<T> => {
  const options = { ...DEFAULTS, ...overrides };

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await operation();
    } catch (error: unknown) {
      const transient = classify(error);
      const isLastAttempt = attempt + 1 >= options.maxAttempts;
      const asksTooLong = (transient?.retryAfterMs ?? 0) > options.maxDelayMs;
      if (transient === undefined || isLastAttempt || asksTooLong) throw error;

      await options.sleep(
        Math.max(transient.retryAfterMs ?? 0, backoffDelay(attempt, options)),
      );
    }
  }
};

// An axios failure worth asking again: no reply at all (timeout, connection
// reset) or an answer saying to come back later. A refusal (4xx) or a 500 is not.
export const transientAxiosFailure = (
  error: unknown,
): Transient | undefined => {
  if (!isAxiosError(error)) return undefined;
  if (error.response === undefined) return {};
  if (!isTransientStatus(error.response.status)) return undefined;

  return { retryAfterMs: retryAfterMs(error.response.headers['retry-after']) };
};
