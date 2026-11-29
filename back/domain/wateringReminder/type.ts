import type { CareType } from '../plantCare/enum';

export type WateringReminderCopy = {
  title: string;
  one: (name: string) => string;
  many: (count: number) => string;
};

export type CareReminderCopy = {
  title: string;
  task: Record<CareType, string>;
  one: (plantName: string, task: string) => string;
  many: (count: number) => string;
};
