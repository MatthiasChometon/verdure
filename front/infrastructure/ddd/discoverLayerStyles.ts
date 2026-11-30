import { globSync } from 'node:fs';
import { sep } from 'node:path';

const buildRootAlias = (file: string): string => `~~/${file.replaceAll(sep, '/')}`;

// Entry stylesheets: infrastructure's, which holds the `@import 'tailwindcss'`. A domain
// `@theme` block only works inside that root file, so the brand tokens are imported by it
// through the `#brand-tokens` alias (see `discoverBrandTokens`), not listed here.
export const discoverLayerStyles = (): string[] =>
  globSync('infrastructure/**/style/*.css').map(buildRootAlias);
