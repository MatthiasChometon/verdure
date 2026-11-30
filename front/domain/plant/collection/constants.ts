// Plants per page of the collection.
export const PLANT_PAGE_SIZE = 12;

// How long the search box waits for a pause in typing before querying.
export const SEARCH_DEBOUNCE_MS = 300;

// The worker resolves the semantic vector asynchronously via a job queue: the list
// is fetched again, a bounded number of times, until it lands.
export const SEMANTIC_RETRY = {
  maxRetries: 8,
  delayMs: 1200,
} as const;
