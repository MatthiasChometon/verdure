import type { ConfigService } from '@nestjs/config';
import { DEV_ORIGINS } from './constants';

// An allowlist, never a reflection. `origin: true` echoes whatever origin asks
// and, paired with credentials, lets any site on the internet read a signed-in
// reader's answers: the browser only sends the cookie because we said yes to
// its origin. The list is the one thing that keeps that from happening.
export const allowedOrigins = (config: ConfigService): string[] => {
  const configured = (config.get<string>('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  if (configured.length > 0) return configured;

  const front = config.get<string>('FRONT_URL');
  return front === undefined
    ? [...DEV_ORIGINS]
    : [...new Set([...DEV_ORIGINS, front])];
};
