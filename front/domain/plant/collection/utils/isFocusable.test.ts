import { describe, expect, it } from 'vitest';
import { isFocusable } from './isFocusable';

describe('isFocusable', () => {
  it('accepts an object with a focus method', () => {
    expect(isFocusable({ focus: (): void => undefined })).toBe(true);
  });

  it.each([null, undefined, 'card', 3, {}, { focus: true }])('rejects %s', (value) => {
    expect(isFocusable(value)).toBe(false);
  });
});
