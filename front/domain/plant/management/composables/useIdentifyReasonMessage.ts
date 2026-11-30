import type { ComputedRef, Ref } from 'vue';

// One static message per actionable failure reason (never a key held in a variable).
export const useIdentifyReasonMessage = (
  reason: Ref<IdentifyFailReason | undefined>,
): ComputedRef<string | undefined> => {
  const { t } = useNuxtApp().$i18n;

  return computed((): string | undefined => {
    switch (reason.value) {
      case 'limit':
        return t('plant.form.identifyLimit');
      case 'not-configured':
        return t('plant.form.identifyNotConfigured');
      case 'quota':
        return t('plant.form.identifyQuota');
      case undefined:
        return undefined;
    }
  });
};
