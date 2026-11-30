import { describe, expect, it } from 'vitest';
import { characterCounter } from './characterCounter';

describe('characterCounter', () => {
  it('shows used over max, without warning below the limit', () => {
    expect(characterCounter(59, 60)).toEqual({ text: '59/60', atMax: false });
  });

  it('warns once the limit is reached', () => {
    expect(characterCounter(60, 60)).toEqual({ text: '60/60', atMax: true });
  });
});
