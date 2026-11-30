import type { AuthView, UseAuthForm } from '../types/authForm.type';
import { bodyOf, endpointOf, isNotVerified } from '../utils/authFormRules';

export const useAuthForm = (onAuthenticated: () => void): UseAuthForm => {
  const { t, locale } = useNuxtApp().$i18n;
  const { refresh } = useAuth();

  const view = ref<AuthView>('login');
  const email = ref('');
  const password = ref('');
  const name = ref('');
  const info = ref<string | undefined>();

  const endpoint = computed((): string => endpointOf(view.value));
  const body = computed((): Record<string, string> =>
    bodyOf(view.value, {
      email: email.value,
      password: password.value,
      name: name.value,
      locale: locale.value,
    }),
  );

  const { error, status, execute, clear } = useApi(() => endpoint.value, {
    method: 'post',
    body,
    key: 'auth-submit',
  });

  const {
    execute: runResend,
    status: resendStatus,
    error: resendError,
    clear: clearResend,
  } = useApi('/auth/resend-verification', {
    method: 'post',
    body: computed((): { email: string } => ({ email: email.value })),
    key: 'auth-resend',
  });

  const isSubmitting = computed((): boolean => status.value === 'pending');
  const isResending = computed((): boolean => resendStatus.value === 'pending');
  const resendFailed = computed((): boolean => Boolean(resendError.value));

  const notVerified = computed((): boolean => isNotVerified(view.value, error.value?.statusCode));
  const { title, submitLabel, errorMessage } = useAuthFormLabels(
    view,
    computed((): boolean => Boolean(error.value)),
    notVerified,
  );

  const submit = async (): Promise<void> => {
    await execute();
    if (error.value) {
      return;
    }
    if (view.value === 'login') {
      await refresh();
      onAuthenticated();
      return;
    }
    info.value =
      view.value === 'register'
        ? t('auth.dialog.checkEmailVerify')
        : t('auth.dialog.checkEmailReset');
  };

  const resend = async (): Promise<void> => {
    await runResend();
    // A failed resend must not claim the mail left; `resendFailed` tells the dialog.
    if (resendError.value) {
      return;
    }
    info.value = t('auth.dialog.checkEmailVerify');
  };

  const setView = (next: AuthView): void => {
    clear();
    clearResend();
    view.value = next;
  };

  const reset = (): void => {
    email.value = '';
    password.value = '';
    name.value = '';
    info.value = undefined;
    view.value = 'login';
    clear();
    clearResend();
  };

  return {
    view,
    email,
    password,
    name,
    info,
    isSubmitting,
    isResending,
    resendFailed,
    notVerified,
    title,
    submitLabel,
    errorMessage,
    submit,
    resend,
    setView,
    reset,
  };
};
