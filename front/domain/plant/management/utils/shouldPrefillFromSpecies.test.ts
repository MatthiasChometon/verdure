import { describe, expect, it } from 'vitest';
import { shouldPrefillFromSpecies } from './shouldPrefillFromSpecies';

describe('shouldPrefillFromSpecies', () => {
  it('prefills on a real change to a non-blank species', () => {
    expect(shouldPrefillFromSpecies('Monstera', '')).toBe(true);
  });

  it('ignores a blank species', () => {
    expect(shouldPrefillFromSpecies('  ', 'Monstera')).toBe(false);
  });

  it('ignores an unchanged species', () => {
    expect(shouldPrefillFromSpecies('Monstera', 'Monstera')).toBe(false);
  });
});
