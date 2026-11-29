import { ImprovementImportance } from './enum';

// Long enough to be an idea, short enough that the column cannot be used as
// storage. "A dark mode" is ten characters and is a real request.
export const MIN_MESSAGE = 10;
export const MAX_MESSAGE = 2000;

// The browser fills these in. Still validated: they arrive from a client, and a
// client is never a reason to trust a string.
export const MAX_CONTEXT_FIELD = 400;

export const IMPORTANCE_LABEL: Record<ImprovementImportance, string> = {
  [ImprovementImportance.NICE_TO_HAVE]: 'Ce serait sympa',
  [ImprovementImportance.WOULD_HELP]: 'Ça aiderait',
  [ImprovementImportance.IMPORTANT]: 'Important',
};
