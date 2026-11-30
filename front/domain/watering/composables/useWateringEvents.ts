import type { ComputedRef, Ref } from 'vue';
import type { WateringEvent, WateringEventsData } from '../types/wateringCalendar.type';

type UseWateringEvents = {
  eventsData: Ref<WateringEventsData>;
  hasError: ComputedRef<boolean>;
  refreshEvents: () => Promise<void>;
  eventsOn: (day: string) => WateringEvent[];
};

// The waterings of the visible range, scoped to one plant when `scopedId` has a value.
export const useWateringEvents = (
  rangeFrom: Ref<string>,
  rangeTo: Ref<string>,
  scopedId: ComputedRef<string | undefined>,
): UseWateringEvents => {
  const {
    data: eventsData,
    error,
    refresh: refreshEvents,
  } = useQuery(
    // One cache per scope: the collection's calendar and a plant's must not share their data.
    scopedId.value === undefined ? 'watering-events' : 'watering-events-plant',
    () =>
      GqlWateringEvents({
        from: rangeFrom.value,
        to: rangeTo.value,
        plantId: scopedId.value,
      }),
    { server: false, watch: [rangeFrom, rangeTo] },
  );
  const events = computed((): WateringEvent[] => {
    const all = eventsData.value?.wateringEvents ?? [];
    return scopedId.value === undefined
      ? all
      : all.filter((event) => event.plantId === scopedId.value);
  });
  const hasError = computed((): boolean => Boolean(error.value));

  const eventsOn = (day: string): WateringEvent[] =>
    events.value.filter((event) => event.wateredOn === day);

  return { eventsData, hasError, refreshEvents, eventsOn };
};
