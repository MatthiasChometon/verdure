import { describe, expect, it } from 'vitest';
import { safeAppPath } from './safeAppPath';

const origin = 'https://verdure.example';

describe('safeAppPath', () => {
  it.each([
    ['https://evil.example/x'],
    ['//evil.example/x'],
    ['javascript:alert(1)'],
    ['http://verdure.example/x'],
    ['//evil.com'],
    ['/.//evil.com/x'],
    ['/a/..//evil.com'],
    ['https://verdure.example//evil.com/x'],
    ['/\\evil.com'],
    ['/\t/evil.com'],
    ['/\n/evil.com'],
    ['\\\\evil.com'],
    [undefined],
    [12],
  ])('collapses %s to the home page', (raw) => {
    expect(safeAppPath(raw, origin)).toBe('/');
  });

  it('accepts a same-origin absolute URL and relative paths', () => {
    expect(safeAppPath('https://verdure.example/aujourdhui', origin)).toBe('/aujourdhui');
    expect(safeAppPath('/calendrier', origin)).toBe('/calendrier');
  });

  it.each(['/calendrier?x=1#a', 'https://verdure.example/a/b', '/.//evil.com', '//evil.com', ''])(
    'is idempotent on %s',
    (raw) => {
      expect(safeAppPath(safeAppPath(raw, origin), origin)).toBe(safeAppPath(raw, origin));
    },
  );
});
