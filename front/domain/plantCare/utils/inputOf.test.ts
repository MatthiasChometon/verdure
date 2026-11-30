import { describe, expect, it } from 'vitest';
import { inputOf } from './inputOf';

describe('inputOf', () => {
  it('returns the input once it is set', () => {
    expect(inputOf({ intervalDays: 7 })).toEqual({ intervalDays: 7 });
  });

  it('keeps falsy values that are set', () => {
    expect(inputOf(0)).toBe(0);
    expect(inputOf('')).toBe('');
  });

  it('refuses a mutation that ran before its input was set', () => {
    expect(() => inputOf(undefined)).toThrow('A care mutation ran before its input was set');
  });
});
