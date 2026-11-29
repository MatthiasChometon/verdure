import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  catchError,
  Observable,
  throwError,
  timeout,
  TimeoutError,
} from 'rxjs';
import { REQUEST_TIMEOUT_MS, SKIP_TIMEOUT_KEY } from './constants';

// Not cancelled: a promise cannot be, so on a timeout the handler keeps running
// and only the caller is answered and stops waiting. That is why a route that
// writes something the caller might resend opts out with `@SkipTimeout()`. No
// GraphQL mutation needs it today: each is database-only (mail, push and the
// embedding run in background tasks, after the answer), so one that outlives
// 30 s is a stuck query whose caller is better told 408 than left waiting.
@Injectable()
export class RequestTimeoutInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (this.isExempt(context)) return next.handle();

    return next.handle().pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((error: unknown): Observable<never> =>
        throwError((): unknown =>
          error instanceof TimeoutError ? new RequestTimeoutException() : error,
        ),
      ),
    );
  }

  // A subscription is meant to outlive any deadline.
  private isExempt(context: ExecutionContext): boolean {
    if (
      this.reflector.getAllAndOverride<boolean | undefined>(SKIP_TIMEOUT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) === true
    )
      return true;

    return (
      context.getType<string>() === 'graphql' &&
      GqlExecutionContext.create(context).getInfo<{
        operation: { operation: string };
      }>().operation.operation === 'subscription'
    );
  }
}
