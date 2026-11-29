import type { Locale } from './locale.type';

// The app is French-first: any language that is not English falls back to French.
export const normaliseLocale = (locale: string): Locale =>
  locale.toLowerCase().startsWith('en') ? 'en' : 'fr';
