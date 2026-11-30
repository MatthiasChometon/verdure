// FALLBACK only, for an unclean drop (PC sleeping) — a clean drop is caught immediately
// via the long-poll's connection close (see markOffline / the worker channel).
export const ONLINE_WINDOW_SECONDS = 40;
