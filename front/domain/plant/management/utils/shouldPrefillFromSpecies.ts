// Only a real, non-blank change of species triggers the advice lookup.
export const shouldPrefillFromSpecies = (next: string, previous: string): boolean =>
  next.trim() !== '' && next !== previous;
