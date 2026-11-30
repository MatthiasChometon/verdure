import type { ComputedRef, Ref } from 'vue';

export type UsePushReminders = {
  // The browser exposes the Notification + Push APIs at all.
  isSupported: ComputedRef<boolean>;
  // The back has VAPID configured (a public key to subscribe with).
  isConfigured: ComputedRef<boolean>;
  // A push subscription exists for this device.
  isSubscribed: Ref<boolean>;
  permission: Ref<NotificationPermission>;
  isBusy: Ref<boolean>;
  // The current state has been read (public key + existing subscription).
  isReady: Ref<boolean>;
  // The last enable/disable failed for a reason other than a denied permission.
  failed: Ref<boolean>;
  refreshState: () => Promise<void>;
  toggle: (enabled: boolean) => Promise<void>;
};
