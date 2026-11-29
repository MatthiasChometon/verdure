import { globSync } from 'node:fs';
import { dirname } from 'node:path';
import { LAYER_CONFIG_GLOBS } from './constants';

export const discoverLayers = (): string[] => globSync(LAYER_CONFIG_GLOBS).map(dirname);
