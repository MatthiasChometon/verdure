import type { MaybeRefOrGetter, Ref } from 'vue';
import type { UseWateringCalendar } from '../types/wateringCalendar.type';
import { projectDueDays } from '../utils/projectDueDays';

// Pass a `plantId` to scope the whole calendar to a single plant (detail page);
// left out, it covers the whole collection (the calendar page).
export const useWateringCalendar = (
  rangeFrom: Ref<string>,
  rangeTo: Ref<string>,
  plantId?: MaybeRefOrGetter<string | undefined>,
): UseWateringCalendar => {
  const scopedId = computed((): string | undefined => toValue(plantId));

  const { eventsData, hasError, refreshEvents, eventsOn } = useWateringEvents(
    rangeFrom,
    rangeTo,
    scopedId,
  );
  const { plantsData, plants, refreshPlants } = useWateringPlants(scopedId);

  // Both fetches gate this since data survives month changes — so it flags only the
  // very first load, never a month navigation.
  const isLoaded = computed(
    (): boolean => eventsData.value !== undefined && plantsData.value !== undefined,
  );

  const { addDays } = useParisDay();
  const { intervalOn } = useWateringSeason();

  const dueByDay = computed((): Map<string, Plant[]> =>
    projectDueDays(plants.value, rangeFrom.value, rangeTo.value, { intervalOn, addDays }),
  );
  const dueOn = (day: string): Plant[] => dueByDay.value.get(day) ?? [];

  const refreshBoth = async (): Promise<void> => {
    await Promise.all([refreshEvents(), refreshPlants()]);
  };

  // First load by hand — the queries are no longer immediate; the events query's
  // watch only refires on range changes, so the initial fetch is triggered here.
  onMounted(async (): Promise<void> => {
    await refreshBoth();
  });

  const { actionFailed, logWatering, removeEvent } = useWateringLog(
    eventsData,
    refreshBoth,
    refreshPlants,
  );

  return { plants, isLoaded, hasError, actionFailed, eventsOn, dueOn, logWatering, removeEvent };
};
