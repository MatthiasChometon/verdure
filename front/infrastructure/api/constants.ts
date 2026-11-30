// What the API client decides on, in one place.

// What a server answers when it is overloaded or asks to come back later, and
// nothing else: a 500 is a bug that will answer the same again, a 4xx a refusal.
export const TRANSIENT_STATUS_CODES: readonly number[] = [408, 429, 502, 503, 504];

// `/auth/*` answers 401 for a wrong password or a wrong confirmation, which is
// a result, not an ended session.
export const ANSWERS_401_AS_RESULT = '/auth/';

// What ofetch never retries by itself: the writes.
export const PAYLOAD_METHODS: ReadonlySet<string> = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// A server that says when to come back is obeyed within this ceiling, so a
// bogus `Retry-After` cannot park the tab.
export const MAX_RETRY_AFTER_MS = 10_000;

// The short jittered wait used when the server does not say when to come back.
export const API_RETRY_BACKOFF = { baseDelayMs: 600, maxDelayMs: 2000 } as const;

// A polling interval is spread over this share around itself (0.8 to 1.2 times).
export const POLL_JITTER = { floor: 0.8, spread: 0.4 } as const;

// Port of the back when it is served beside the front on a local/LAN host.
export const LOCAL_BACK_PORT = 3000;

// A phone capture is ~12 MP; 1280px on the longest side stays crisp for any
// card/timeline/thumbnail at a fraction of the weight.
export const STORAGE_MAX_SIDE = 1280;
