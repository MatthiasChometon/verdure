import type { Locale } from '../user/locale.type';
import type { CareReminderCopy } from './type';

// Localised copy for the OTHER care routines' reminder (watering has its own
// message). French-first; anything else falls back to French.
export const CARE_COPY: Record<Locale, CareReminderCopy> = {
  fr: {
    title: 'verdure',
    task: {
      FERTILIZING: 'engrais',
      MISTING: 'brumisation',
      ROTATING: 'rotation vers la lumière',
      REPOTTING: 'rempotage',
    },
    one: (plantName, task) => `${plantName} : ${task} aujourd'hui.`,
    many: (count) => `${count} soins à faire aujourd'hui.`,
  },
  en: {
    title: 'verdure',
    task: {
      FERTILIZING: 'fertilising',
      MISTING: 'misting',
      ROTATING: 'rotating toward the light',
      REPOTTING: 'repotting',
    },
    one: (plantName, task) => `${plantName}: ${task} today.`,
    many: (count) => `${count} care tasks due today.`,
  },
};
