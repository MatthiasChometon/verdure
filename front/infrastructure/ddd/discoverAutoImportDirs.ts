import { globSync } from 'node:fs';

// Auto-imported by name rather than path, so a `types/` or `composables/`
// folder is picked up at any depth inside a layer — a capability subfolder
// like `plant/analysis/composables` needs no config of its own.
export const discoverAutoImportDirs = (): string[] => [
  ...globSync(['domain/**/types', 'infrastructure/**/types']),
  ...globSync(['domain/**/composables', 'infrastructure/**/composables']),
];
