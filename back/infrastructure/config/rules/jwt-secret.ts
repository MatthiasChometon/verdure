import { MIN_JWT_SECRET_LENGTH, PLACEHOLDER_JWT_SECRET } from '../constants';
import type { Options, RawEnvironment } from '../env.type';

export const weakSecretWhenDeployed = (
  raw: RawEnvironment,
  { deployed }: Options,
): string[] => {
  const secret = raw.JWT_SECRET;
  if (!deployed || typeof secret !== 'string' || secret.trim() === '') {
    return [];
  }
  if (secret === PLACEHOLDER_JWT_SECRET) {
    return [
      'JWT_SECRET must not be the placeholder shipped with the repository',
    ];
  }

  return secret.length < MIN_JWT_SECRET_LENGTH
    ? [`JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters`]
    : [];
};
