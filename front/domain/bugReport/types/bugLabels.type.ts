import type { BugSeverity, BugStatus } from '#gql/default';

export type UseBugLabels = {
  severityLabel: (severity: BugSeverity) => string;
  statusLabel: (status: BugStatus) => string;
};
