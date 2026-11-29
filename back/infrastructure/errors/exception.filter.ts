import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { GqlArgumentsHost } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
import {
  bodyOf,
  clientErrorFrom,
  codeOfGraphqlError,
  conflictFrom,
  statusOfGraphqlError,
} from './error-mapping';
import { codeOfStatus } from './graphql-error';

// The one place an error becomes an answer, for REST and GraphQL alike. What a
// caller may read is decided here: an expected failure (HttpException) goes out
// as thrown, a constraint violation becomes a 409, and anything else is logged
// with its stack and answered with a generic 500: the message of an unknown
// error can carry SQL, a path or a secret.
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly requestLogger = new Logger('Request');

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // Already a well-formed GraphQL error with its own code (a rejected query).
    if (exception instanceof GraphQLError) {
      this.logRefusal(
        host,
        codeOfGraphqlError(exception),
        statusOfGraphqlError(exception),
      );
      throw exception;
    }

    const expected = this.expectedFailureOf(exception);
    const failure = expected ?? this.logUnexpected(exception);

    // GraphQL answers 200 and puts the failure in the body: rethrowing lets
    // the formatter in the GraphQL module give it its stable code. An
    // unexpected failure already wrote its one (error) entry above.
    if (host.getType<string>() === 'graphql') {
      if (expected !== undefined) {
        const status = failure.getStatus();
        this.logRefusal(host, codeOfStatus(status), status);
      }
      throw failure;
    }

    this.httpAdapterHost.httpAdapter.reply(
      host.switchToHttp().getResponse(),
      bodyOf(failure),
      failure.getStatus(),
    );
  }

  // The one request-log line of a failed GraphQL operation (a guard refuses
  // before the request-log interceptor runs): which operation, the status when
  // known and the code. Never the arguments, the query text or a token.
  private logRefusal(
    host: ArgumentsHost,
    code: string,
    status: number | undefined,
  ): void {
    const info = GqlArgumentsHost.create(host).getInfo<{
      parentType: { name: string };
      fieldName: string;
    }>();

    this.requestLogger.warn(
      [`${info.parentType.name}.${info.fieldName}`, status, code]
        .filter((part) => part !== undefined)
        .join(' '),
    );
  }

  private expectedFailureOf(exception: unknown): HttpException | undefined {
    return exception instanceof HttpException
      ? exception
      : (clientErrorFrom(exception) ?? conflictFrom(exception));
  }

  private logUnexpected(exception: unknown): HttpException {
    this.logger.error(
      exception instanceof Error
        ? exception.message
        : 'A non-Error value was thrown.',
      exception instanceof Error ? exception.stack : undefined,
    );

    return new InternalServerErrorException();
  }
}
