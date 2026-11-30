import type { ComputedRef, Ref } from 'vue';
import type { PendingPairingQuery } from '#gql';

export type PairingOutcome = 'approved' | 'denied';
export type PairingRequest = NonNullable<PendingPairingQuery['pendingPairing']>;
export type QueryStatus = 'idle' | 'pending' | 'success' | 'error';

export type UsePairing = {
  code: ComputedRef<string>;
  device: ComputedRef<PairingRequest | undefined>;
  queryStatus: Ref<QueryStatus>;
  outcome: Ref<PairingOutcome | undefined>;
  approving: ComputedRef<boolean>;
  approveError: Ref<unknown>;
  denyError: Ref<unknown>;
  approve: () => Promise<void>;
  deny: () => Promise<void>;
  retryLookup: () => Promise<void>;
};
