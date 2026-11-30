import type { PairingStatus } from './enum';

export type PairingPoll =
  | { status: typeof PairingStatus.PENDING }
  | { status: typeof PairingStatus.APPROVED; token: string | null }
  | { status: typeof PairingStatus.DENIED }
  // Never stored: derived from `expiresAt` (or an unknown secret) at poll time.
  | { status: 'expired' };
