import { BugSeverity, BugStatus } from '#gql/default';
import type { UseBugLabels } from '../types/bugLabels.type';

export const useBugLabels = (): UseBugLabels => {
  const { t } = useNuxtApp().$i18n;

  const severityLabel = (severity: BugSeverity): string =>
    ({
      [BugSeverity.BLOCKING]: t('bugReport.blocking'),
      [BugSeverity.ANNOYING]: t('bugReport.annoying'),
      [BugSeverity.COSMETIC]: t('bugReport.cosmetic'),
    })[severity];

  const statusLabel = (status: BugStatus): string =>
    ({
      [BugStatus.NEW]: t('bugReport.admin.statusNew'),
      [BugStatus.FIXED]: t('bugReport.admin.statusFixed'),
      [BugStatus.DISMISSED]: t('bugReport.admin.statusDismissed'),
    })[status];

  return { severityLabel, statusLabel };
};
