import type { ImprovementImportance, ImprovementStatus } from '#gql/default';

export type UseImprovementLabels = {
  importanceLabel: (importance: ImprovementImportance) => string;
  statusLabel: (status: ImprovementStatus) => string;
};
