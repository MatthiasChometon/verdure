<script setup lang="ts">
// When nothing is due, stays as a calm "all caught up" line rather than
// vanishing, so the daily ritual always has a visible home.
import { plainBadgeClasses } from '~~/infrastructure/ui/utils/plainBadge';

// The first cards are on screen at once (a phone shows two): they load now, the rest waits.
const EAGER_IMAGES = 4;

const emit = defineEmits<{ watered: [] }>();

const { data, due, mode, refresh } = useDueBand();
const { wateringId, actionFailed, water } = useWaterDuePlant(data, () => emit('watered'));

// The parent refreshes the band when the collection changes elsewhere (a save,
// a delete, a watering from the main list).
const reload = async (): Promise<void> => {
  await refresh();
};
defineExpose({ reload });
</script>

<template>
  <section v-if="mode === 'loading'" class="mb-8">
    <div aria-hidden="true">
      <div class="mb-3 flex items-center gap-2">
        <UiSkeleton class="size-5 rounded" />
        <UiSkeleton class="h-4 w-40" />
      </div>
      <div class="-mx-1 flex gap-3 overflow-hidden px-1">
        <UiSkeleton v-for="n in 3" :key="n" class="h-40 w-40 shrink-0 rounded-xl" />
      </div>
    </div>
    <span class="sr-only" role="status">{{ $t('plant.today.loading') }}</span>
  </section>

  <section v-else-if="mode === 'error'" class="mb-8">
    <p class="text-error mb-2 text-sm" role="alert">{{ $t('plant.today.error') }}</p>
    <UButton size="xs" variant="soft" icon="i-lucide-refresh-cw" @click="() => refresh()">
      {{ $t('plant.today.retry') }}
    </UButton>
  </section>

  <section
    v-else-if="mode === 'empty'"
    class="border-default/60 bg-elevated/40 mb-8 flex items-center gap-2.5 rounded-2xl border px-4 py-3"
  >
    <UIcon name="i-lucide-check" class="text-primary size-5 shrink-0" aria-hidden="true" />
    <p class="text-muted text-sm">{{ $t('plant.today.empty') }}</p>
  </section>

  <section
    v-else-if="mode === 'due'"
    class="border-default/60 bg-elevated/40 mb-8 rounded-2xl border p-4 sm:p-5"
    aria-labelledby="today-band-title"
  >
    <h2
      id="today-band-title"
      class="text-highlighted mb-3 flex items-center gap-2 text-sm font-semibold"
    >
      <UIcon name="i-lucide-droplets" class="text-primary size-5 shrink-0" aria-hidden="true" />
      {{ $t('plant.today.title') }}
      <span :class="plainBadgeClasses">{{ due.length }}</span>
    </h2>

    <p v-if="actionFailed" class="text-error mb-2 text-sm" role="alert">
      {{ $t('plant.today.actionFailed') }}
    </p>

    <ul class="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
      <li
        v-for="(plant, position) in due"
        :key="plant.id"
        class="border-default/60 bg-default flex w-40 shrink-0 flex-col overflow-hidden rounded-xl border"
      >
        <img
          v-if="plant.imageUrl"
          :src="imageVariant(plant.imageUrl, 480)"
          :srcset="imageSrcset(plant.imageUrl, [480, 960])"
          sizes="160px"
          :alt="plant.name"
          :loading="position < EAGER_IMAGES ? 'eager' : 'lazy'"
          decoding="async"
          class="bg-elevated h-20 w-full object-cover"
        />
        <div v-else class="bg-primary/10 text-primary flex h-20 w-full items-center justify-center">
          <UIcon name="i-lucide-leaf" class="size-6" aria-hidden="true" />
        </div>
        <div class="flex flex-1 flex-col gap-2 p-2.5">
          <p class="text-highlighted truncate text-sm font-medium" :title="plant.name">
            {{ plant.name }}
          </p>
          <UiPlainButton
            variant="solid"
            size="xs"
            class="w-full justify-center"
            :disabled="wateringId === plant.id"
            @click="water(plant.id)"
          >
            <UIcon
              :name="wateringId === plant.id ? 'i-lucide-loader-circle' : 'i-lucide-droplet'"
              :class="['size-4 shrink-0', { 'animate-spin': wateringId === plant.id }]"
              aria-hidden="true"
            />
            {{ $t('plant.today.water') }}
          </UiPlainButton>
        </div>
      </li>
    </ul>
  </section>
</template>
