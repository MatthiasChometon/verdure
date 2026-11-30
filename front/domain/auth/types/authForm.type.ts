import type { ComputedRef, Ref } from 'vue';

export type AuthView = 'login' | 'register' | 'forgot';

export type AuthFormFields = {
  email: string;
  password: string;
  name: string;
  locale: string;
};

export type UseAuthForm = {
  view: Ref<AuthView>;
  email: Ref<string>;
  password: Ref<string>;
  name: Ref<string>;
  info: Ref<string | undefined>;
  isSubmitting: ComputedRef<boolean>;
  isResending: ComputedRef<boolean>;
  resendFailed: ComputedRef<boolean>;
  notVerified: ComputedRef<boolean>;
  title: ComputedRef<string>;
  submitLabel: ComputedRef<string>;
  errorMessage: ComputedRef<string | undefined>;
  submit: () => Promise<void>;
  resend: () => Promise<void>;
  setView: (next: AuthView) => void;
  reset: () => void;
};

export type AuthFormLabels = Pick<UseAuthForm, 'title' | 'submitLabel' | 'errorMessage'>;
