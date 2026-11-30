<script setup lang="ts">
import type { PlantPickItem, WateringEvent } from '../types/wateringCalendar.type';

const {
  title,
  events,
  isFutureDay,
  actionFailed,
  plantItems,
  plantId = undefined,
} = defineProps<{
  title: string;
  events: WateringEvent[];
  isFutureDay: boolean;
  actionFailed: boolean;
  plantItems: PlantPickItem[];
  // Scoped to one plant: log straight away, no picker to choose from.
  plantId?: string | undefined;
}>();

const open = defineModel<boolean>('open', { required: true });
// USelectMenu's model is `null` when nothing is picked.
const selectedPlant = defineModel<string | null>('selectedPlant', { required: true });

const emit = defineEmits<{ log: [plantId?: string]; remove: [id: string] }>();
</script>

<template>
  <UModal v-model:open="open" :title="title">
    <template #body>
      <div class="flex flex-col gap-4">
        <p v-if="actionFailed" class="text-error text-sm" role="alert">
          {{ $t('plant.calendar.actionFailed') }}
        </p>

        <div v-if="events.length > 0" class="flex flex-col gap-2">
          <div
            v-for="event in events"
            :key="event.id"
            class="border-default/60 flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
          >
            <span class="flex items-center gap-2 text-sm">
              <UIcon name="i-lucide-droplet" class="text-primary size-4" aria-hidden="true" />
              {{ event.plantName }}
            </span>
            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              :aria-label="$t('plant.calendar.deleteEvent')"
              @click="emit('remove', event.id)"
            />
          </div>
        </div>
        <p v-else class="text-dimmed text-sm">{{ $t('plant.calendar.empty') }}</p>

        <p v-if="isFutureDay" class="text-dimmed text-sm">
          {{ $t('plant.calendar.future') }}
        </p>
        <div v-else-if="plantId !== undefined">
          <UButton v-if="events.length === 0" icon="i-lucide-droplet" @click="emit('log', plantId)">
            {{ $t('plant.calendar.log') }}
          </UButton>
          <p v-else class="text-dimmed text-sm">{{ $t('plant.calendar.alreadyLogged') }}</p>
        </div>
        <div v-else-if="plantItems.length > 0" class="flex items-end gap-2">
          <USelectMenu
            v-model="selectedPlant"
            :items="plantItems"
            value-key="value"
            clear
            :placeholder="$t('plant.calendar.pickPlant')"
            class="flex-1"
          />
          <UButton icon="i-lucide-droplet" :disabled="selectedPlant === null" @click="emit('log')">
            {{ $t('plant.calendar.log') }}
          </UButton>
        </div>
        <p v-else class="text-dimmed text-sm">{{ $t('plant.calendar.noPlants') }}</p>
      </div>
    </template>
  </UModal>
</template>
