import { ImprovementImportance, ImprovementStatus } from '#gql/default';
import type { UseImprovementLabels } from '../types/improvementLabels.type';

export const useImprovementLabels = (): UseImprovementLabels => {
  const { t } = useNuxtApp().$i18n;

  const importanceLabel = (importance: ImprovementImportance): string =>
    ({
      [ImprovementImportance.NICE_TO_HAVE]: t('improvement.niceToHave'),
      [ImprovementImportance.WOULD_HELP]: t('improvement.wouldHelp'),
      [ImprovementImportance.IMPORTANT]: t('improvement.important'),
    })[importance];

  const statusLabel = (status: ImprovementStatus): string =>
    ({
      [ImprovementStatus.NEW]: t('improvement.admin.statusNew'),
      [ImprovementStatus.PLANNED]: t('improvement.admin.statusPlanned'),
      [ImprovementStatus.DONE]: t('improvement.admin.statusDone'),
      [ImprovementStatus.DECLINED]: t('improvement.admin.statusDeclined'),
    })[status];

  return { importanceLabel, statusLabel };
};
