import { describe, expect, it } from 'vitest';
import { toFailReason } from './toFailReason';

describe('toFailReason', () => {
  it.each(['quota', 'limit', 'not-configured'])('keeps the known reason %s', (reason) => {
    expect(toFailReason(reason)).toBe(reason);
  });

  it.each([undefined, null, '', 'boom', 'QUOTA'])('drops %s', (value) => {
    expect(toFailReason(value)).toBeUndefined();
  });
});
