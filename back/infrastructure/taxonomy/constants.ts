// GBIF_URL only exists so the load replica can stand a stub in for the third party.
export const GBIF_URL = process.env.GBIF_URL ?? 'https://api.gbif.org/v1';

// GBIF is a public API with no SLA; a hung call must not stall the request.
export const TAXONOMY_TIMEOUT_MS = 30_000;

export const PLANTAE_KEY = 6;

export const SUGGEST_MIN_QUERY_LENGTH = 2;
export const SUGGEST_FETCH_LIMIT = '20';
export const SUGGEST_MAX_MATCHES = 10;

export const SWEEP_PAGE = 1000;
export const SWEEP_CONCURRENCY = 8;

// A sweep makes thousands of calls over minutes: a few patient attempts each.
export const SEARCH_RETRY = {
  maxAttempts: 5,
  baseDelayMs: 1000,
  maxDelayMs: 8000,
} as const;
