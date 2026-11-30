import { describe, expect, it } from 'vitest';
import { bodyOf, endpointOf, isNotVerified } from './authFormRules';

const fields = { email: 'a@b.c', password: 'secret', name: 'Ada', locale: 'fr' };

describe('the auth form rules', () => {
  it.each([
    ['login', '/auth/login'],
    ['register', '/auth/register'],
    ['forgot', '/auth/forgot-password'],
  ] as const)('posts the %s view to %s', (view, endpoint) => {
    expect(endpointOf(view)).toBe(endpoint);
  });

  it('sends every field when registering', () => {
    expect(bodyOf('register', fields)).toEqual(fields);
  });

  it('sends only the email when the password is forgotten', () => {
    expect(bodyOf('forgot', fields)).toEqual({ email: 'a@b.c' });
  });

  it('sends the email and password when logging in', () => {
    expect(bodyOf('login', fields)).toEqual({ email: 'a@b.c', password: 'secret' });
  });

  it('flags an unverified email only for a 403 on login', () => {
    expect(isNotVerified('login', 403)).toBe(true);
    expect(isNotVerified('login', 401)).toBe(false);
    expect(isNotVerified('register', 403)).toBe(false);
    expect(isNotVerified('login', undefined)).toBe(false);
  });
});
