import { ConflictException, HttpException } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import postgres from 'postgres';
import { FALLBACK_GRAPHQL_CODE, MAX_CAUSE_DEPTH, SQL_STATE } from './constants';

export const codeOfGraphqlError = (error: GraphQLError): string =>
  typeof error.extensions.code === 'string'
    ? error.extensions.code
    : FALLBACK_GRAPHQL_CODE;

export const statusOfGraphqlError = (
  error: GraphQLError,
): number | undefined => {
  const { http } = error.extensions as { http?: { status?: unknown } };
  return typeof http?.status === 'number' ? http.status : undefined;
};

const sqlStateOf = (error: unknown): string | undefined => {
  let current = error;
  for (
    let depth = 0;
    depth < MAX_CAUSE_DEPTH && current instanceof Error;
    depth += 1
  ) {
    if (current instanceof postgres.PostgresError) return current.code;
    current = current.cause;
  }
  return undefined;
};

export const conflictFrom = (
  exception: unknown,
): ConflictException | undefined => {
  const state = sqlStateOf(exception);
  if (
    state !== SQL_STATE.uniqueViolation &&
    state !== SQL_STATE.foreignKeyViolation
  ) {
    return undefined;
  }

  return new ConflictException('The request conflicts with existing data.');
};

// Fastify's own errors (body over the limit, broken JSON, unsupported media
// type, upload over the cap) are not HttpExceptions but carry the status to
// answer with. They are the caller's mistake, not a crash: answered as such and
// not logged as an error.
export const clientErrorFrom = (
  exception: unknown,
): HttpException | undefined => {
  if (!(exception instanceof Error) || !('statusCode' in exception)) {
    return undefined;
  }
  const { statusCode } = exception;
  if (typeof statusCode !== 'number' || statusCode < 400 || statusCode >= 500) {
    return undefined;
  }

  // Fastify's own code (FST_ERR_...) stays in the body for the caller.
  const code = 'code' in exception ? String(exception.code) : undefined;

  return new HttpException(
    { statusCode, message: exception.message, code },
    statusCode,
  );
};

export const bodyOf = (failure: HttpException): object => {
  const response = failure.getResponse();
  return typeof response === 'string'
    ? { statusCode: failure.getStatus(), message: response }
    : response;
};
