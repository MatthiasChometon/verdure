import { globSync } from 'node:fs';
import { resolve } from 'node:path';

export const discoverLayerTranslations = (locale: string): string[] =>
  globSync([
    `domain/**/translation/${locale}.json`,
    `infrastructure/**/translation/${locale}.json`,
  ]).map((file) => resolve(file));
