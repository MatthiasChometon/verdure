export type ComponentDir = {
  path: string;
  prefix: string;
  pathPrefix: boolean;
  extensions: string[];
};

export type DynamicLayers = {
  layerList: string[];
  layerConfigTsGlobList: string[];
  cssList: string[];
  typesDirList: string[];
  componentsList: ComponentDir[];
  translationFileList: (locale: string) => string[];
};
