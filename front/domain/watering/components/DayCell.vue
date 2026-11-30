<script setup lang="ts">
import type { WateringEvent } from '../types/wateringCalendar.type';

defineProps<{ cell: CalendarDay; events: WateringEvent[]; due: Plant[] }>();

const emit = defineEmits<{ open: [] }>();
</script>

<template>
  <button
    type="button"
    class="border-default/50 hover:border-primary focus-visible:border-primary flex min-h-14 flex-col gap-1 rounded-lg border p-1 text-left transition-colors sm:min-h-20 sm:p-1.5"
    :class="[
      cell.inMonth ? 'bg-elevated/30' : 'opacity-40',
      cell.isToday ? 'ring-primary ring-2' : '',
    ]"
    @click="emit('open')"
  >
    <span class="text-muted text-xs" :class="cell.isToday ? 'text-primary font-bold' : ''">
      {{ cell.day }}
    </span>

    <!-- Compact dots on phones (full names would not fit 7 columns). -->
    <div class="flex flex-wrap gap-0.5 sm:hidden">
      <span
        v-for="event in events"
        :key="event.id"
        class="size-1.5 rounded-full bg-green-500"
        aria-hidden="true"
      />
      <span
        v-for="plant in due"
        :key="plant.id"
        class="size-1.5 rounded-full bg-amber-500"
        aria-hidden="true"
      />
    </div>

    <span
      v-for="event in events"
      :key="`event-${event.id}`"
      class="hidden items-center gap-1 truncate rounded bg-green-500/15 px-1 text-[10px] text-green-700 sm:flex dark:text-green-400"
    >
      <UIcon name="i-lucide-droplet" class="size-2.5 shrink-0" aria-hidden="true" />
      {{ event.plantName }}
    </span>
    <span
      v-for="plant in due"
      :key="`due-${plant.id}`"
      class="hidden items-center gap-1 truncate rounded bg-amber-500/15 px-1 text-[10px] text-amber-700 sm:flex dark:text-amber-400"
    >
      <UIcon name="i-lucide-alarm-clock" class="size-2.5 shrink-0" aria-hidden="true" />
      {{ plant.name }}
    </span>
  </button>
</template>
