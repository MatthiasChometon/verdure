import { describe, expect, it } from 'vitest';
import { notificationUrl } from './notificationUrl';

describe('notificationUrl', () => {
  it('reads the url the reminder carries', () => {
    expect(notificationUrl({ url: '/calendrier' })).toBe('/calendrier');
  });

  it.each([[undefined], [null], ['/calendrier'], [42], [{}]])('reads nothing from %j', (data) => {
    expect(notificationUrl(data)).toBeUndefined();
  });
});
