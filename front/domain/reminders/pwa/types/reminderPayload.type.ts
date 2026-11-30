// A watering reminder as the service worker shows it. The push body comes from the
// network, so every field is validated before it reaches the notification API.
export type ReminderPayload = { title: string; body: string; url: string };
