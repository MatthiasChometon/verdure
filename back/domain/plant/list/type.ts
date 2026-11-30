import { type SQL } from 'drizzle-orm';

export type Relevance = { where: SQL; rank: SQL };

export type SemanticQuery = { vector: number[] | undefined; pending: boolean };
