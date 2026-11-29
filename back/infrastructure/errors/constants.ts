// PostgreSQL SQLSTATE codes answered as a 409 conflict.
export const SQL_STATE = {
  uniqueViolation: '23505',
  foreignKeyViolation: '23503',
} as const;

// The driver error sits under the ORM's own wrapper, as `cause`: how many
// levels are walked before giving up.
export const MAX_CAUSE_DEPTH = 5;

export const FALLBACK_GRAPHQL_CODE = 'INTERNAL_SERVER_ERROR';
