// Dev front (Nuxt on 3666) and the visual-test preview, used when nothing is
// configured: a deployment MUST set ALLOWED_ORIGINS or FRONT_URL.
export const DEV_ORIGINS: readonly string[] = [
  'http://localhost:3666',
  'http://localhost:3667',
];

// Fastify's own default for a JSON body, written down so the cap is visible.
// Photographs arrive as multipart and are capped separately (UPLOAD_LIMIT_BYTES).
export const BODY_LIMIT_BYTES = 1024 * 1024;

export const UPLOAD_LIMIT_BYTES = 5 * 1024 * 1024;

// Neither Fastify nor Node bounds how long a handler may run: `requestTimeout`
// only covers receiving the request, and the connection timeout is off. A stuck
// query or a slow photograph conversion would hold the request until the proxy
// gave up. Generous for the slowest honest route (an 8 MB photograph), short
// enough to free the request before the host's own deadline.
export const REQUEST_TIMEOUT_MS = 30_000;

export const SKIP_TIMEOUT_KEY = 'skipRequestTimeout';

// What a server answers when it is overloaded or asks to come back later, and
// nothing else: a 500 is a bug that will answer the same again, a 4xx a refusal.
export const TRANSIENT_STATUSES: ReadonlySet<number> = new Set([
  408, 429, 502, 503, 504,
]);

export const RETRY_DEFAULTS = {
  maxAttempts: 3,
  baseDelayMs: 200,
  maxDelayMs: 2000,
} as const;

// 20 requests per minute per client.
export const THROTTLE_TTL_MS = 60_000;
export const THROTTLE_LIMIT = 20;
