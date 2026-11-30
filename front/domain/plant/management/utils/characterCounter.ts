import type { CharacterCounter } from '../types/characterCounter.type';

export const characterCounter = (length: number, max: number): CharacterCounter => ({
  text: `${length}/${max}`,
  atMax: length >= max,
});
