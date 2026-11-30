import { BugSeverity } from '#gql/default';

export const severityColour = (severity: BugSeverity): 'error' | 'warning' | 'neutral' =>
  severity === BugSeverity.BLOCKING
    ? 'error'
    : severity === BugSeverity.ANNOYING
      ? 'warning'
      : 'neutral';
