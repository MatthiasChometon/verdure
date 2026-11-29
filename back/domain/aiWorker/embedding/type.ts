// What a plant's embedding is computed from.
export type PlantEmbeddingText = {
  name: string;
  species: string;
  description?: string;
};

// A plant to (re)embed, and whose it is.
export type PlantEmbeddingRequest = PlantEmbeddingText & {
  plantId: string;
  userId: string;
};

export type CachedVector = { vector: number[]; at: number };
