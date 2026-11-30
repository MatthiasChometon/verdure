import { describe, expect, it } from 'vitest';
import { withoutTrailingSlash } from './withoutTrailingSlash';

describe('withoutTrailingSlash', () => {
  it.each([
    ['/profil/', '/profil'],
    ['/profil', '/profil'],
    ['/', '/'],
    ['', ''],
  ])('turns %j into %j', (path, expected) => {
    expect(withoutTrailingSlash(path)).toBe(expected);
  });
});
