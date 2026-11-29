import type { Locale } from '../user/locale.type';
import type { WateringReminderCopy } from './type';

// Localised copy for the reminder notification, per supported UI language. The
// app is French-first; anything else falls back to French.
export const WATERING_COPY: Record<Locale, WateringReminderCopy> = {
  fr: {
    title: 'verdure',
    one: (name) => `${name} a soif aujourd'hui.`,
    many: (count) => `${count} plantes ont besoin d'eau aujourd'hui.`,
  },
  en: {
    title: 'verdure',
    one: (name) => `${name} is thirsty today.`,
    many: (count) => `${count} plants need watering today.`,
  },
};
