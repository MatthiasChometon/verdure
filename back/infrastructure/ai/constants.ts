// The embedder may cold-start a model, hence the generous budget; past it the
// call is hung, and the request (or the background sweep) must not wait forever.
export const AI_TIMEOUT_MS = 60_000;
