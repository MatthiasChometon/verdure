import type { ComputedRef } from 'vue';
import type { ImprovementRequestsQuery } from '#gql';
import type { ImprovementStatus } from '#gql/default';

export type ImprovementRequest = ImprovementRequestsQuery['improvementRequests'][number];

export type UseImprovementRequestsAdmin = {
  requests: ComputedRef<ImprovementRequest[]>;
  hasError: ComputedRef<boolean>;
  isLoading: ComputedRef<boolean>;
  actionFailed: ComputedRef<boolean>;
  reload: () => Promise<void>;
  setStatus: (id: string, status: ImprovementStatus) => Promise<void>;
};
