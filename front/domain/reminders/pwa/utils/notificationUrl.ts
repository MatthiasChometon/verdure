// The target the reminder was shown with (`data.url`), whatever the notification carries.
export const notificationUrl = (data: unknown): unknown =>
  typeof data === 'object' && data !== null && 'url' in data ? data.url : undefined;
