<script setup lang="ts">
import type { CareType } from '#gql/default';

const {
  plantName,
  meta,
  schedule = undefined,
} = defineProps<{
  plantName: string;
  meta: CareTypeMeta;
  schedule?: CareSchedule | undefined;
}>();

const emit = defineEmits<{
  configure: [type: CareType];
  done: [type: CareType];
  remove: [type: CareType];
}>();

const isTracked = computed((): boolean => schedule !== undefined);

const { status, statusLabel, dotClass } = useCareRowStatus(() => schedule);
const { calendarReminder, lastDoneLabel } = useCareRowDates(
  () => plantName,
  () => meta,
  () => schedule,
);
</script>

<template>
  <div class="border-default/60 flex flex-col gap-3 rounded-xl border p-4">
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <span
          class="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg"
          aria-hidden="true"
        >
          <UIcon :name="meta.icon" class="size-5" />
        </span>
        <div class="min-w-0">
          <p class="text-highlighted text-sm font-medium">{{ meta.label() }}</p>
          <p v-if="isTracked && schedule" class="text-dimmed text-xs">
            {{
              $t(
                'plant.care.every',
                { count: schedule.intervalDays },
                { plural: schedule.intervalDays },
              )
            }}
          </p>
          <p v-else class="text-dimmed text-xs">{{ $t('plant.care.notTracked') }}</p>
        </div>
      </div>

      <UiPlainButton
        v-if="!isTracked"
        size="xs"
        color="primary"
        variant="soft"
        @click="emit('configure', meta.type)"
      >
        <UIcon name="i-lucide-plus" class="size-4 shrink-0" />
        {{ $t('plant.care.add') }}
      </UiPlainButton>
    </div>

    <template v-if="isTracked && schedule && status">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 text-xs font-medium">
          <span class="size-2 shrink-0 rounded-full" :class="dotClass" aria-hidden="true" />
          <span class="text-muted">
            {{ statusLabel }}
          </span>
        </span>
        <span v-if="lastDoneLabel" class="text-dimmed text-xs">
          {{ $t('plant.care.lastDone') }} {{ lastDoneLabel }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UiPlainButton size="xs" variant="solid" @click="emit('done', meta.type)">
          <UIcon name="i-lucide-check" class="size-4 shrink-0" />
          {{ $t('plant.care.markDone') }}
        </UiPlainButton>
        <CalendarAddButton v-if="calendarReminder" size="xs" :reminder="calendarReminder" />
        <UiPlainButton
          size="xs"
          :aria-label="$t('plant.care.edit')"
          @click="emit('configure', meta.type)"
        >
          <UIcon name="i-lucide-pencil" class="size-4 shrink-0" />
          {{ $t('plant.care.edit') }}
        </UiPlainButton>
        <UiPlainButton
          size="xs"
          color="error"
          :aria-label="$t('plant.care.remove')"
          @click="emit('remove', meta.type)"
        >
          <UIcon name="i-lucide-trash-2" class="size-4 shrink-0" />
          {{ $t('plant.care.remove') }}
        </UiPlainButton>
      </div>
    </template>
  </div>
</template>
