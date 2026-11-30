import type { ComputedRef } from 'vue';

type UseCareRowDates = {
  calendarReminder: ComputedRef<RecurringReminder | undefined>;
  lastDoneLabel: ComputedRef<string | undefined>;
};

// The dates of a care row: the recurring reminder offered for the calendar and the day the
// routine was last done.
export const useCareRowDates = (
  plantName: () => string,
  meta: () => CareTypeMeta,
  schedule: () => CareSchedule | undefined,
): UseCareRowDates => {
  const { t, locale } = useNuxtApp().$i18n;

  const calendarReminder = computed((): RecurringReminder | undefined => {
    const current = schedule();
    const nextDueOn = current?.nextDueOn ?? undefined;
    if (current === undefined || nextDueOn === undefined) {
      return undefined;
    }
    return {
      title: t('plant.care.calendarTitle', { type: meta().label(), name: plantName() }),
      description: t(
        'plant.care.calendarDescription',
        { days: current.intervalDays },
        { plural: current.intervalDays },
      ),
      startDate: nextDueOn,
      intervalDays: current.intervalDays,
    };
  });

  // A calendar day, not an instant: formatted in UTC so the machine zone cannot shift it.
  const lastDoneLabel = computed((): string | undefined => {
    const lastDoneOn = schedule()?.lastDoneOn ?? undefined;
    return lastDoneOn === undefined
      ? undefined
      : new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }).format(
          new Date(`${lastDoneOn}T00:00:00Z`),
        );
  });

  return { calendarReminder, lastDoneLabel };
};
