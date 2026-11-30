import { describe, expect, it } from 'vitest';
import { readPayload } from './readPayload';

const origin = 'https://verdure.example';

describe('readPayload', () => {
  it('reads a JSON push body', () => {
    const data = {
      json: (): unknown => ({ title: 'Arrosage', body: 'Monstera', url: '/calendrier' }),
      text: (): string => 'ignored',
    };

    expect(readPayload(data, origin)).toEqual({
      title: 'Arrosage',
      body: 'Monstera',
      url: '/calendrier',
    });
  });

  it('shows the default reminder for a push without a body', () => {
    expect(readPayload(null, origin)).toEqual({ title: 'verdure', body: '', url: '/' });
  });

  it('shows the text of a body that is not JSON', () => {
    const data = {
      json: (): unknown => {
        throw new SyntaxError('Unexpected token');
      },
      text: (): string => 'plain words',
    };

    expect(readPayload(data, origin)).toEqual({ title: 'verdure', body: 'plain words', url: '/' });
  });
});
