import { ConfigService } from '@nestjs/config';
import { describe, expect, it } from 'vitest';
import { SessionCookie } from './cookie';

const cookieWith = (env: Record<string, string>): SessionCookie =>
  new SessionCookie(new ConfigService(env));

const WEEK = 7 * 24 * 60 * 60;
const TEN_MINUTES = 10 * 60;

describe('SessionCookie', () => {
  it('names the auth cookies', () => {
    const cookie = cookieWith({});

    expect(cookie.token).toBe('auth_token');
    expect(cookie.state).toBe('oauth_state');
  });

  it('issues a Lax, non-secure cookie on a same-host deploy', () => {
    const cookie = cookieWith({});

    expect(cookie.tokenOptions()).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: WEEK,
    });
    expect(cookie.stateOptions()).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: TEN_MINUTES,
    });
  });

  it('issues a SameSite=None; Secure cookie for a cross-site front', () => {
    const cookie = cookieWith({ CROSS_SITE_COOKIES: 'true' });

    expect(cookie.tokenOptions()).toEqual({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      path: '/',
      maxAge: WEEK,
    });
  });

  it('scopes the cookie to the shared parent domain and prefers it over cross-site', () => {
    const cookie = cookieWith({
      CROSS_SITE_COOKIES: 'true',
      COOKIE_DOMAIN: 'example.test',
    });

    expect(cookie.tokenOptions()).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      domain: 'example.test',
      maxAge: WEEK,
    });
  });

  it('clears with the same attributes it set, minus the max age', () => {
    const cookie = cookieWith({ CROSS_SITE_COOKIES: 'true' });

    expect(cookie.clearOptions()).toEqual({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      path: '/',
    });
  });
});
