import type { ConfigService } from '@nestjs/config';
import { DEFAULT_PORT } from './constants';
import type { Options, RawEnvironment } from './env.type';
import { weakSecretWhenDeployed } from './rules/jwt-secret';
import { malformedMailPort } from './rules/mail-port';
import { malformedPositiveIntegers } from './rules/positive-integers';
import { halfConfiguredPush } from './rules/push';
import { malformedReminder } from './rules/reminder';
import { missingRequired } from './rules/required';
import { isBlank, isPort } from './value';

// Run by bootstrap before anything is built, and by the deploy script before it
// restarts the app, so a bad .env stops there with every problem listed. Values
// are never echoed: they may be secrets. It is not wired through
// `ConfigModule`'s `validate` hook on purpose: that one validates a copy taken
// when the module loads, and `ConfigService` would then read that copy instead
// of the live `process.env`.
export const validateEnvironment = (
  raw: RawEnvironment,
  options: Options = { deployed: false },
): void => {
  const problems = [
    ...missingRequired(raw),
    ...malformedMailPort(raw),
    ...malformedPositiveIntegers(raw),
    ...halfConfiguredPush(raw),
    ...malformedReminder(raw),
    ...weakSecretWhenDeployed(raw, options),
  ];

  if (problems.length > 0) {
    throw new Error(`Invalid environment: ${problems.join('; ')}.`);
  }
};

// Read only where a port is actually bound: under Passenger the host hands the
// process its socket and PORT is never looked at, so whatever it set must not
// stop the boot.
export const listenPort = (raw: RawEnvironment): number => {
  if (isBlank(raw.PORT)) return DEFAULT_PORT;
  if (!isPort(String(raw.PORT).trim())) {
    throw new Error('Invalid environment: PORT must be a TCP port.');
  }

  return Number(raw.PORT);
};

// The value of a setting listed in OPTIONAL_POSITIVE_INTEGERS, or its default
// when unset: boot has already refused any other shape.
export const positiveIntegerSetting = (
  config: ConfigService,
  name: string,
  fallback: number,
): number => {
  const raw = config.get<string>(name);
  return raw === undefined || raw.trim() === '' ? fallback : Number(raw.trim());
};
