import type { Focusable } from '../types/plantGridNavigation.type';

export const isFocusable = (instance: unknown): instance is Focusable =>
  typeof instance === 'object' &&
  instance !== null &&
  'focus' in instance &&
  typeof instance.focus === 'function';
