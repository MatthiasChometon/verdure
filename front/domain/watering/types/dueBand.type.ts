import type { PlantsDueQuery } from '#gql';

export type DueBandMode = 'loading' | 'due' | 'empty' | 'error';

export type DuePlants = PlantsDueQuery['plantsDue'];
