import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { listenUnderPassenger, underPassenger } from './passenger';

const created = vi.hoisted(() => ({ listen: vi.fn() }));

vi.mock('node:http', () => ({
  createServer: (): { listen: typeof created.listen } => created,
}));

describe('passenger', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'PhusionPassenger');
    created.listen.mockClear();
  });

  it('is not detected without the Passenger global', () => {
    expect(underPassenger()).toBe(false);
  });

  it('is detected once Passenger has set its global', () => {
    Reflect.set(globalThis, 'PhusionPassenger', {});

    expect(underPassenger()).toBe(true);
  });

  it('builds the modules, settles the Fastify plugins, then listens on the passenger socket', async () => {
    const calls: string[] = [];
    const fastify = {
      ready: (): Promise<void> => {
        calls.push('ready');
        return Promise.resolve();
      },
      routing: vi.fn(),
    };
    const app = {
      getHttpAdapter: () => ({ getInstance: () => fastify }),
      init: (): Promise<void> => {
        calls.push('init');
        return Promise.resolve();
      },
    } as unknown as NestFastifyApplication;
    created.listen.mockImplementation(() => calls.push('listen'));

    await listenUnderPassenger(app);

    expect(calls).toEqual(['init', 'ready', 'listen']);
    expect(created.listen).toHaveBeenCalledWith('passenger');
  });
});
