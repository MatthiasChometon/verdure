// The push services behind the browsers' Push API. The server POSTs to a stored
// endpoint on its own, so an endpoint the client could point anywhere would let
// any signed-in user make it call internal addresses (SSRF). Only these hosts
// (and their subdomains) are ever called.
export const PUSH_SERVICE_DOMAINS = [
  'fcm.googleapis.com', // Chrome, Edge, Brave, Opera, Samsung Internet
  'push.services.mozilla.com', // Firefox
  'push.apple.com', // Safari, iOS web apps
  'notify.windows.com', // legacy Edge
];

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
