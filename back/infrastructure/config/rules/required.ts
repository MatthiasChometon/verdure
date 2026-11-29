import { NEVER_EMPTY } from '../constants';
import type { RawEnvironment } from '../env.type';
import { isBlank } from '../value';

// What the modules already read with `getOrThrow` while the app is built: listed
// here so a bad deployment gets every missing name at once, before anything is
// wired, instead of the first one Nest happens to meet. Variables that only one
// feature needs (Google, Pl@ntNet) stay optional on purpose: leaving them empty
// is how that feature is switched off.
const requiredNames = (raw: RawEnvironment): string[] => [
  'DATABASE_URL',
  'JWT_SECRET',
  'MAIL_HOST',
  'MAIL_FROM',
  // The `ethereal` test inbox brings its own port.
  ...(raw.MAIL_HOST === 'ethereal' ? [] : ['MAIL_PORT']),
  ...(raw.STORAGE_DRIVER === 's3'
    ? [
        'S3_ENDPOINT',
        'S3_REGION',
        'S3_BUCKET',
        'S3_ACCESS_KEY',
        'S3_SECRET_KEY',
      ]
    : []),
];

export const missingRequired = (raw: RawEnvironment): string[] =>
  requiredNames(raw)
    .filter((name): boolean =>
      NEVER_EMPTY.has(name) ? isBlank(raw[name]) : raw[name] === undefined,
    )
    .map((name): string => `${name} is required`);
