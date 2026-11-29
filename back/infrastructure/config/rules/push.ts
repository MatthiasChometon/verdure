import type { RawEnvironment } from '../env.type';
import { isBlank } from '../value';

// One key without the other is a half-configured push: the service would start
// with push silently off, which nobody asked for.
export const halfConfiguredPush = (raw: RawEnvironment): string[] =>
  isBlank(raw.VAPID_PUBLIC_KEY) !== isBlank(raw.VAPID_PRIVATE_KEY)
    ? ['VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY must be set together']
    : [];
