import type { AuthFormFields, AuthView } from '../types/authForm.type';

export const endpointOf = (view: AuthView): string => {
  if (view === 'register') return '/auth/register';
  if (view === 'forgot') return '/auth/forgot-password';
  return '/auth/login';
};

export const bodyOf = (view: AuthView, fields: AuthFormFields): Record<string, string> => {
  if (view === 'register') {
    return {
      email: fields.email,
      password: fields.password,
      name: fields.name,
      locale: fields.locale,
    };
  }
  if (view === 'forgot') {
    return { email: fields.email };
  }
  return { email: fields.email, password: fields.password };
};

// A verified-email requirement surfaces as 403 on login.
export const isNotVerified = (view: AuthView, statusCode: number | undefined): boolean =>
  view === 'login' && statusCode === 403;
