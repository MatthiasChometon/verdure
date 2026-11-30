import type { ComputedRef, Ref } from 'vue';
import type { WateringEventsQuery } from '#gql';

export type WateringEvent = WateringEventsQuery['wateringEvents'][number];

export type WateringEventsData = WateringEventsQuery | undefined;

export type UseWateringCalendar = {
  plants: ComputedRef<Plant[]>;
  isLoaded: ComputedRef<boolean>;
  hasError: ComputedRef<boolean>;
  // The last watering added or removed was refused: the optimistic change was rolled back.
  actionFailed: Ref<boolean>;
  eventsOn: (day: string) => WateringEvent[];
  dueOn: (day: string) => Plant[];
  logWatering: (day: string, plantId: string, plantName: string) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
};

// `description` shows the species under the name in the picker (Nuxt UI item).
export type PlantPickItem = SelectItem<string> & { description: string };
