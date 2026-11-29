<script setup lang="ts">
import { en, fr } from '@nuxt/ui/locale';

const { locale } = useNuxtApp().$i18n;
// Localize Nuxt UI's own strings ("No data", search placeholders, …) to match
// the app language — they are separate from the @nuxtjs/i18n messages.
const uiLocale = computed(() => (locale.value === 'fr' ? fr : en));

useSiteHead();

const {
  foliageMounted,
  buttonsMounted,
  toasterMounted,
  bugReportMounted,
  improvementMounted,
  plantnetKeyMounted,
  remindersMounted,
  calendarFeedMounted,
} = useDeferredMounts();
</script>

<template>
  <UApp :locale="uiLocale" :toaster="null">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <!-- Decoration and dialogs are not part of the first paint: they load after hydration, so their
         code is neither in the first HTML nor among the scripts the page preloads. -->
    <LazySiteAmbientFoliage v-if="foliageMounted" />
    <template v-if="buttonsMounted">
      <LazyBugReportButton />
      <LazyImprovementRequestButton />
    </template>
    <LazyUToaster v-if="toasterMounted" />
    <LazyBugReportDialog v-if="bugReportMounted" />
    <LazyImprovementRequestDialog v-if="improvementMounted" />
    <LazyAiPlantnetKeyDialog v-if="plantnetKeyMounted" />
    <LazyRemindersDialog v-if="remindersMounted" />
    <LazyCalendarFeedDialog v-if="calendarFeedMounted" />
  </UApp>
</template>
