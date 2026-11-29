// Query-embedding cache: a repeated search (and the front's retry while a job is in flight)
// resolves without re-embedding.
export const QUERY_CACHE = {
  ttlMs: 15 * 60 * 1000,
  maxEntries: 500,
} as const;
