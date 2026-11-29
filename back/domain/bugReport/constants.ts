import { BugSeverity } from './enum';

// Long enough to say something, short enough that the column cannot be used as
// storage. "It doesn't work" is ten characters and is still a real report.
export const MIN_MESSAGE = 10;
export const MAX_MESSAGE = 2000;

// The browser fills these in. They are still validated: they arrive from a
// client, and a client is never a reason to trust a string.
export const MAX_CONTEXT_FIELD = 400;

export const SEVERITY_LABEL: Record<BugSeverity, string> = {
  [BugSeverity.BLOCKING]: 'Bloquant',
  [BugSeverity.ANNOYING]: 'Gênant',
  [BugSeverity.COSMETIC]: 'Cosmétique',
};
