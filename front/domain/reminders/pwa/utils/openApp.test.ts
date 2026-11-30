import { describe, expect, it, vi } from 'vitest';
import { openApp } from './openApp';

const origin = 'https://verdure.example';

describe('openApp', () => {
  it('focuses the first open tab and navigates it to the target', async () => {
    const tab = { focus: vi.fn().mockResolvedValue(undefined), navigate: vi.fn() };
    tab.navigate.mockResolvedValue(undefined);
    const openWindow = vi.fn();
    const matchAll = vi.fn().mockResolvedValue([tab]);

    await openApp('/calendrier?x=1', origin, { matchAll, openWindow });

    expect(matchAll).toHaveBeenCalledWith({ type: 'window', includeUncontrolled: true });
    expect(tab.focus).toHaveBeenCalledTimes(1);
    expect(tab.navigate).toHaveBeenCalledWith('https://verdure.example/calendrier?x=1');
    expect(openWindow).not.toHaveBeenCalled();
  });

  it('still resolves when the open tab refuses to navigate', async () => {
    const tab = {
      focus: vi.fn().mockResolvedValue(undefined),
      navigate: vi.fn().mockRejectedValue(new Error('cross-origin')),
    };

    await expect(
      openApp('/', origin, { matchAll: vi.fn().mockResolvedValue([tab]), openWindow: vi.fn() }),
    ).resolves.toBeUndefined();
  });

  it('opens a new window when no tab is open', async () => {
    const openWindow = vi.fn().mockResolvedValue(undefined);

    await openApp('/aujourdhui', origin, {
      matchAll: vi.fn().mockResolvedValue([]),
      openWindow,
    });

    expect(openWindow).toHaveBeenCalledWith('https://verdure.example/aujourdhui');
  });
});
