import { ImprovementImportance, ImprovementStatus } from '#gql/default';

export const importanceColour = (
  importance: ImprovementImportance,
): 'primary' | 'info' | 'neutral' =>
  importance === ImprovementImportance.IMPORTANT
    ? 'primary'
    : importance === ImprovementImportance.WOULD_HELP
      ? 'info'
      : 'neutral';

export const statusColour = (status: ImprovementStatus): 'primary' | 'success' | 'neutral' =>
  status === ImprovementStatus.PLANNED
    ? 'primary'
    : status === ImprovementStatus.DONE
      ? 'success'
      : 'neutral';
