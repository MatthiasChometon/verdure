/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { NOTIFICATION_ICON, NOTIFICATION_TAG } from './constants';
import { notificationUrl } from './utils/notificationUrl';
import { openApp } from './utils/openApp';
import { readPayload } from './utils/readPayload';
import { safeAppPath } from './utils/safeAppPath';

// Precaches built assets (as generateSW did) and shows/opens watering reminders
// pushed by the back. Compiled by @vite-pwa/nuxt (injectManifest), not vue-tsc.

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// registerType: 'autoUpdate' — an updated worker serves the latest at once.
self.skipWaiting();
clientsClaim();

// A watering reminder: a push carrying a JSON {title, body, url}. Show it, and
// keep the worker alive until the notification is on screen.
self.addEventListener('push', (event: PushEvent) => {
  const payload = readPayload(event.data, self.location.origin);
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: NOTIFICATION_ICON,
      badge: NOTIFICATION_ICON,
      tag: NOTIFICATION_TAG,
      data: { url: payload.url },
    }),
  );
});

// Tapping the notification focuses an already-open verdure tab (navigating it to
// the reminder's target) or opens a new one.
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();
  const url = notificationUrl(event.notification.data);
  event.waitUntil(
    openApp(safeAppPath(url, self.location.origin), self.location.origin, self.clients),
  );
});
