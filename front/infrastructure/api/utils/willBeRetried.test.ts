import { describe, expect, it } from 'vitest';
import { willBeRetried } from './willBeRetried';

describe('willBeRetried', () => {
  it('retries a read once on a transient status', () => {
    expect(willBeRetried({ method: 'GET' }, 503)).toBe(true);
    expect(willBeRetried({}, 429)).toBe(true);
  });

  it('never retries a write by default', () => {
    expect(willBeRetried({ method: 'post' }, 503)).toBe(false);
  });

  it('does not retry a status that is not transient', () => {
    expect(willBeRetried({ method: 'GET' }, 500)).toBe(false);
    expect(willBeRetried({ method: 'GET' }, 404)).toBe(false);
  });

  it('counts a missing answer as a 500, which is not transient', () => {
    expect(willBeRetried({ method: 'GET' }, undefined)).toBe(false);
  });

  it('obeys an explicit retry count or its absence', () => {
    expect(willBeRetried({ method: 'POST', retry: 2 }, 503)).toBe(true);
    expect(willBeRetried({ method: 'GET', retry: 0 }, 503)).toBe(false);
    expect(willBeRetried({ method: 'GET', retry: false }, 503)).toBe(false);
    expect(willBeRetried(undefined, 503)).toBe(false);
  });
});
