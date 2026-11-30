import { PAYLOAD_METHODS } from '../constants';
import type { FailedCallOptions } from '../types/failure-handlers.type';
import { isTransientStatus } from './backoff';

// What ofetch retries by itself: a read (never a write) once more, on the
// project's transient statuses only (`retryStatusCodes`, see the api plugin). A
// call about to be retried has not failed yet; only the attempt that does is
// worth reporting. ofetch counts a missing answer as a 500, which is not transient.
export const willBeRetried = (options: FailedCallOptions, status: number | undefined): boolean => {
  if (options === undefined || options.retry === false) return false;

  const remaining =
    typeof options.retry === 'number'
      ? options.retry
      : PAYLOAD_METHODS.has((options.method ?? 'GET').toUpperCase())
        ? 0
        : 1;

  return remaining > 0 && isTransientStatus(status ?? 500);
};
