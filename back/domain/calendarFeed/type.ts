import type { CareType } from '../plantCare/enum';
import type { Locale } from '../user/locale.type';

export type FeedEvent = {
  // Stable per plant+task (not a fresh UUID per fetch): subscribed calendars
  // re-fetch this feed periodically and match VEVENTs by UID, so a stable id
  // lets the due date update in place instead of piling up duplicates.
  uid: string;
  title: string;
  description: string;
  dueOn: string;
};

export type FeedCopy = {
  wateringTitle: (name: string) => string;
  wateringDescription: (name: string) => string;
  careTitle: (name: string, task: string) => string;
  careDescription: (name: string, task: string) => string;
};

export type FeedCareLabels = Record<Locale, Record<CareType, string>>;
