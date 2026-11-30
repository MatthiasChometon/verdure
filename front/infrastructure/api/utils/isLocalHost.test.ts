import { describe, expect, it } from 'vitest';
import { isLocalHost } from './isLocalHost';

describe('isLocalHost', () => {
  it.each(['localhost', '127.0.0.1', '10.1.2.3', '192.168.0.12', '172.16.0.1', '172.31.255.1'])(
    'is true for %s',
    (hostname) => {
      expect(isLocalHost(hostname)).toBe(true);
    },
  );

  it.each(['verdure.example', '172.15.0.1', '172.32.0.1', '8.8.8.8', '192.169.0.1'])(
    'is false for %s',
    (hostname) => {
      expect(isLocalHost(hostname)).toBe(false);
    },
  );
});
