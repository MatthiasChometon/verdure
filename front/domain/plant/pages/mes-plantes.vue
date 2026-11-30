<script setup lang="ts">
defineI18nRoute({ paths: { fr: '/mes-plantes', en: '/my-plants' } });

const { isAuthReady, isLoggedIn } = useAuth();
const { open: openAuthDialog } = useAuthDialog();

const {
  search,
  sortKey,
  genus,
  hasImage,
  petSafe,
  page,
  pageSize,
  plants,
  total,
  facets,
  aiOnline,
  semanticPending,
  isLoading,
  isReloading,
  isEmpty,
  hasError,
  refresh,
  refreshFacets,
  clearFilters,
  waterFromList,
} = usePlantCollection();

const { isFormOpen, editingPlant, deletingPlant, openCreate, openEdit } = usePlantDialogs();

const { onSaved, onDeleted } = usePlantListSync({ plants, page, refresh, refreshFacets });

const toolbar = useTemplateRef<{ focusSearch: () => void }>('toolbar');

const { isHelpOpen, isBlocked } = usePlantPageShortcuts({
  create: openCreate,
  focusSearch: (): void => toolbar.value?.focusSearch(),
  isFormOpen,
  deletingPlant,
});
</script>

<template>
  <main id="content" class="mx-auto w-full max-w-5xl flex-1 px-6 pt-28 pb-10">
    <PlantSkeleton v-if="!isAuthReady || isLoading" />

    <PlantSignInPrompt v-else-if="!isLoggedIn" @login="openAuthDialog" />

    <template v-else>
      <UiAnimationReveal variant="up">
        <header class="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 class="text-highlighted text-4xl font-bold tracking-tight sm:text-5xl">
              {{ $t('plant.title') }}
            </h1>
            <p class="text-muted mt-3 text-lg">{{ $t('plant.subtitle') }}</p>
          </div>
          <div class="flex items-center gap-2">
            <UiPlainButton
              square
              class="max-sm:hidden"
              :aria-label="$t('plant.shortcuts.title')"
              :title="$t('plant.shortcuts.hint')"
              @click="isHelpOpen = true"
            >
              <UIcon name="i-lucide-keyboard" class="size-5 shrink-0" aria-hidden="true" />
            </UiPlainButton>
            <UiPlainButton variant="solid" size="lg" @click="openCreate">
              <UIcon name="i-lucide-plus" class="size-5 shrink-0" aria-hidden="true" />
              {{ $t('plant.add') }}
            </UiPlainButton>
          </div>
        </header>
      </UiAnimationReveal>

      <div v-if="hasError" class="flex flex-col items-start gap-4">
        <UAlert
          role="alert"
          color="error"
          variant="soft"
          icon="i-lucide-triangle-alert"
          :title="$t('plant.error')"
          class="w-full"
        />
        <UButton color="neutral" variant="soft" icon="i-lucide-rotate-cw" @click="refresh()">
          {{ $t('plant.retry') }}
        </UButton>
      </div>

      <PlantEmpty v-else-if="isEmpty" @add="openCreate" />

      <template v-else>
        <UiAnimationReveal variant="up">
          <PlantToolbar
            ref="toolbar"
            v-model:search="search"
            v-model:sort="sortKey"
            :ai-online="aiOnline"
            :semantic-pending="semanticPending"
          />
        </UiAnimationReveal>
        <UiAnimationReveal variant="up">
          <PlantFilters
            v-model:genus="genus"
            v-model:has-image="hasImage"
            v-model:pet-safe="petSafe"
            :facets="facets"
          />
        </UiAnimationReveal>

        <!-- Fixed wrapper around the no-results/list fork: without it, toggling
             between them re-creates and re-animates the toolbar/filters above. -->
        <div>
          <p
            class="text-muted mb-6 text-sm tabular-nums"
            :class="{ 'sr-only': total === 0 }"
            role="status"
            aria-live="polite"
          >
            {{ $t('plant.resultsCount', { count: total }, { plural: total }) }}
          </p>

          <PlantNoResults v-if="plants.length === 0" @clear="clearFilters" />

          <template v-else>
            <!-- No opacity/dim on reload: it flashed on every keystroke. The
                   previous results stay put until the new ones arrive. -->
            <div :aria-busy="isReloading">
              <PlantList
                :plants="plants"
                :blocked="isBlocked"
                @edit="openEdit"
                @delete="deletingPlant = $event"
                @water="waterFromList"
              />
            </div>

            <div v-if="total > pageSize" class="mt-10 flex justify-center">
              <UPagination v-model:page="page" :total="total" :items-per-page="pageSize" />
            </div>
          </template>
        </div>
      </template>
    </template>

    <PlantFormDialog v-model:open="isFormOpen" v-model:plant="editingPlant" @saved="onSaved" />
    <PlantDeleteDialog v-model="deletingPlant" @deleted="onDeleted" />
    <PlantShortcutsHelp v-model:open="isHelpOpen" />
  </main>
</template>
