import { describe, expect, it } from 'vitest';
import { inputOf } from './inputOf';

describe('inputOf', () => {
  it('returns the input once it is set', () => {
    expect(inputOf('https://push.example/endpoint')).toBe('https://push.example/endpoint');
  });

  it('refuses a mutation that ran before its input was set', () => {
    expect(() => inputOf(undefined)).toThrow('A reminders mutation ran before its input was set');
  });
});
