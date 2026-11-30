import { buildComponentDirs } from './discoverComponentDirs';
import { discoverAutoImportDirs } from './discoverAutoImportDirs';
import { discoverLayers } from './discoverLayers';
import { discoverLayerStyles } from './discoverLayerStyles';
import { discoverLayerTranslations } from './discoverLayerTranslations';
import { LAYER_CONFIG_GLOBS } from './constants';
import type { DynamicLayers } from './dynamicLayers.type';

const prependParentDir = (glob: string): string => `../${glob}`;

// Every slice is a real Nuxt layer discovered by its own nuxt.config.ts —
// derive the root config's wiring from the filesystem, no manual edit needed.
export const buildDynamicLayers = (): DynamicLayers => {
  const layers = discoverLayers();
  return {
    layerList: layers,
    layerConfigTsGlobList: LAYER_CONFIG_GLOBS.map(prependParentDir),
    cssList: discoverLayerStyles(),
    typesDirList: discoverAutoImportDirs(),
    componentsList: layers.flatMap((layerPath) => buildComponentDirs(layerPath, layers)),
    translationFileList: discoverLayerTranslations,
  };
};
