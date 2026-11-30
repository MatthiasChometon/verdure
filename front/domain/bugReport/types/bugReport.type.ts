import type { ComputedRef } from 'vue';
import type { BugReportsQuery } from '#gql';
import type { BugStatus } from '#gql/default';

export type BugReport = BugReportsQuery['bugReports'][number];

export type UseBugReportsAdmin = {
  reports: ComputedRef<BugReport[]>;
  hasError: ComputedRef<boolean>;
  isLoading: ComputedRef<boolean>;
  actionFailed: ComputedRef<boolean>;
  reload: () => Promise<void>;
  setStatus: (id: string, status: BugStatus) => Promise<void>;
  setBlocked: (reportId: string, blocked: boolean) => Promise<void>;
};
