import type { AuthFormLabels, AuthView } from '../types/authForm.type';

export const useAuthFormLabels = (
  view: Ref<AuthView>,
  hasError: ComputedRef<boolean>,
  notVerified: ComputedRef<boolean>,
): AuthFormLabels => {
  const { t } = useNuxtApp().$i18n;

  const title = computed(
    (): string =>
      ({
        login: t('auth.dialog.loginTitle'),
        register: t('auth.dialog.registerTitle'),
        forgot: t('auth.dialog.forgotTitle'),
      })[view.value],
  );
  const submitLabel = computed(
    (): string =>
      ({
        login: t('auth.dialog.submitLogin'),
        register: t('auth.dialog.submitRegister'),
        forgot: t('auth.dialog.submitForgot'),
      })[view.value],
  );
  const errorMessage = computed((): string | undefined => {
    if (!hasError.value || notVerified.value) {
      return undefined;
    }
    if (view.value === 'register') {
      return t('auth.dialog.registerError');
    }
    if (view.value === 'forgot') {
      return t('auth.dialog.forgotError');
    }
    return t('auth.dialog.loginError');
  });

  return { title, submitLabel, errorMessage };
};
