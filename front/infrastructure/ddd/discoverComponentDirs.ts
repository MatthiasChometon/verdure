import { globSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { STRUCTURAL_SEGMENTS } from './constants';
import type { ComponentDir } from './dynamicLayers.type';

// A layer's components can sit directly under `components/` or be grouped by
// capability (`plant/analysis/components`, `plant/care/components`…) — every
// `components` folder found anywhere in the layer shares the layer's OWN
// prefix (pathPrefix:false already ignores intermediate segments), so
// grouping components by capability never renames a single tag. A NESTED
// layer (its own nuxt.config.ts, e.g. `ui/layers/animation`) owns its
// `components` subtree and registers separately — excluded here so it isn't
// also swept into the parent's glob under the parent's (wrong) prefix.
export const buildComponentDirs = (layerPath: string, allLayers: string[]): ComponentDir[] =>
  globSync(`${layerPath}/**/components`)
    .filter((path) => !isOwnedByNestedLayer(path, layerPath, allLayers))
    .map((path) => ({
      path,
      prefix: deriveLayerPrefix(layerPath),
      pathPrefix: false,
      extensions: ['.vue'],
    }));

const isOwnedByNestedLayer = (
  componentsPath: string,
  layerPath: string,
  allLayers: string[],
): boolean =>
  allLayers.some(
    (candidate) =>
      candidate !== layerPath &&
      candidate.startsWith(`${layerPath}${sep}`) &&
      componentsPath.startsWith(`${candidate}${sep}`),
  );

// A layer's auto-import prefix is its path in PascalCase, minus the structural
// segments: infrastructure/ui/layers/animation -> UiAnimation, domain/home -> Home.
const deriveLayerPrefix = (layerPath: string): string =>
  relative('.', layerPath).split(sep).filter(isNameSegment).map(capitalise).join('');

const isNameSegment = (segment: string): boolean => !STRUCTURAL_SEGMENTS.includes(segment);

const capitalise = (segment: string): string => segment.charAt(0).toUpperCase() + segment.slice(1);
