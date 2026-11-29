// A folder is a Nuxt layer when it holds its own nuxt.config.ts.
export const LAYER_CONFIG_GLOBS: string[] = [
  'domain/**/nuxt.config.ts',
  'infrastructure/**/nuxt.config.ts',
];

// Folders whose name is structure only: they never appear in a component prefix.
export const STRUCTURAL_SEGMENTS: string[] = ['domain', 'infrastructure', 'layers'];
