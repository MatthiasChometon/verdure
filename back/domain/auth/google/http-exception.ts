import {
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { isAxiosError } from 'axios';
import { RETRYABLE_STATUSES, UNAVAILABLE_MESSAGE } from './constants';

// Google refusing the request (4xx other than 408 and 429) means the code or
// token is bad: 401. Google failing (5xx), timing out (408), rate limiting
// (429) or being unreachable is not the caller's fault: 503, logged with the
// status or code only (never the URL, which can carry the authorisation
// code). Anything that is not an HTTP failure is a bug: logged with its cause
// and rethrown as it was.
export const toHttpException = (
  error: unknown,
  message: string,
  logger: Logger,
): Error => {
  if (!isAxiosError(error)) {
    logger.error(message, error instanceof Error ? error.stack : String(error));
    return error instanceof Error
      ? error
      : new Error(message, { cause: error });
  }
  const status = error.response?.status;
  if (status !== undefined && !RETRYABLE_STATUSES.has(status) && status < 500) {
    return new UnauthorizedException(message);
  }
  logger.warn(
    `Google unreachable or failing: ${status ?? error.code ?? 'unknown'}`,
  );
  return new ServiceUnavailableException(UNAVAILABLE_MESSAGE);
};
