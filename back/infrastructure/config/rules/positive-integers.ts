import { OPTIONAL_POSITIVE_INTEGERS } from '../constants';
import type { RawEnvironment } from '../env.type';
import { isBlank, isPositiveInteger } from '../value';

export const malformedPositiveIntegers = (raw: RawEnvironment): string[] =>
  OPTIONAL_POSITIVE_INTEGERS.filter(
    (name) =>
      !isBlank(raw[name]) && !isPositiveInteger(String(raw[name]).trim()),
  ).map((name): string => `${name} must be a positive integer`);
