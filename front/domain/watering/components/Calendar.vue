<script setup lang="ts">
import type { PlantPickItem } from '../types/wateringCalendar.type';

// Scope the calendar to a single plant (detail page) when `plantId` is given;
// without it, it covers the whole collection (calendar page).
const { plantId = undefined } = defineProps<{ plantId?: string }>();

const { locale } = useNuxtApp().$i18n;

const { todayIso } = useParisDay();
const { days, weekdayLabels, monthLabel, rangeFrom, rangeTo, shiftMonth } = useCalendarMonth();
const { plants, isLoaded, hasError, actionFailed, eventsOn, dueOn, logWatering, removeEvent } =
  useWateringCalendar(rangeFrom, rangeTo, () => plantId);

const openDay = ref<string>();
const selectedPlantId = ref<string | undefined>(undefined);
// USelectMenu's model is `null` when nothing is picked, never `undefined`.
const selectedPlantModel = computed({
  get: (): string | null => selectedPlantId.value ?? null,
  set: (value: string | null): void => {
    selectedPlantId.value = value ?? undefined;
  },
});

// Start every day's popup with an empty picker and no failure message (never a stale
// selection or refusal carried over from the previously opened day).
watch(openDay, () => {
  selectedPlantId.value = undefined;
  actionFailed.value = false;
});

const dayDialog = computed({
  get: (): boolean => openDay.value !== undefined,
  set: (open: boolean): void => {
    if (!open) {
      openDay.value = undefined;
    }
  },
});

// A watering can only be logged once its day has arrived (today or earlier).
const isFutureDay = computed(
  (): boolean => openDay.value !== undefined && openDay.value > todayIso(),
);

// The day is a calendar date, not an instant: format it in UTC so the machine zone cannot shift it.
const dayLabel = computed((): string =>
  openDay.value === undefined
    ? ''
    : new Intl.DateTimeFormat(locale.value, { dateStyle: 'full', timeZone: 'UTC' }).format(
        new Date(`${openDay.value}T00:00:00Z`),
      ),
);

// `description` shows the species under the name in the picker (Nuxt UI item).
const plantItems = computed((): PlantPickItem[] =>
  plants.value.map((plant) => ({
    label: plant.name,
    description: plant.species,
    value: plant.id,
  })),
);

const onLogWatering = async (explicitPlantId?: string): Promise<void> => {
  const day = openDay.value;
  const targetId = explicitPlantId ?? selectedPlantId.value;
  if (day === undefined || targetId === undefined || isFutureDay.value) {
    return;
  }
  const plantName = plants.value.find((plant) => plant.id === targetId)?.name ?? '';
  selectedPlantId.value = undefined;
  await logWatering(day, targetId, plantName);
};
</script>

<template>
  <section>
    <header class="mb-4 flex items-center justify-between">
      <UButton
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="ghost"
        :aria-label="$t('plant.calendar.previous')"
        @click="shiftMonth(-1)"
      />
      <h2 class="text-highlighted text-lg font-semibold capitalize">{{ monthLabel }}</h2>
      <UButton
        icon="i-lucide-chevron-right"
        color="neutral"
        variant="ghost"
        :aria-label="$t('plant.calendar.next')"
        @click="shiftMonth(1)"
      />
    </header>

    <UAlert
      v-if="hasError"
      role="alert"
      color="error"
      variant="soft"
      icon="i-lucide-triangle-alert"
      :title="$t('plant.calendar.error')"
    />

    <div v-else-if="!isLoaded" class="grid grid-cols-7 gap-px" aria-hidden="true">
      <span class="sr-only" role="status">{{ $t('plant.loading') }}</span>
      <UiSkeleton
        v-for="weekday in 7"
        :key="`sk-weekday-${weekday}`"
        class="mx-auto my-1 h-4 w-8"
      />
      <UiSkeleton
        v-for="cell in 42"
        :key="`sk-cell-${cell}`"
        class="min-h-14 rounded-lg sm:min-h-20"
      />
    </div>

    <div v-else class="grid grid-cols-7 gap-px">
      <div
        v-for="label in weekdayLabels"
        :key="label"
        class="text-dimmed py-1 text-center text-xs font-medium capitalize"
      >
        {{ label }}
      </div>

      <WateringDayCell
        v-for="cell in days"
        :key="cell.iso"
        :cell="cell"
        :events="eventsOn(cell.iso)"
        :due="dueOn(cell.iso)"
        @open="openDay = cell.iso"
      />
    </div>

    <WateringDayDialog
      v-model:open="dayDialog"
      v-model:selected-plant="selectedPlantModel"
      :title="dayLabel"
      :events="openDay === undefined ? [] : eventsOn(openDay)"
      :is-future-day="isFutureDay"
      :action-failed="actionFailed"
      :plant-items="plantItems"
      :plant-id="plantId"
      @log="onLogWatering"
      @remove="removeEvent"
    />
  </section>
</template>
