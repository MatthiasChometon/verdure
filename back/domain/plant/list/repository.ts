import { Inject, Injectable } from '@nestjs/common';
import { type SQL, and, asc, desc, eq, sql } from 'drizzle-orm';
import {
  DATABASE,
  type Database,
} from '../../../infrastructure/database/token';
import { SemanticEmbeddingService } from '../../aiWorker/embedding/service';
import { LatestWatering } from '../latest-watering';
import { Plant } from '../model';
import { PlantMapper } from '../mapper';
import { plant } from '../schema';
import { PlantsArgs } from './args';
import { PlantSortField } from './enum';
import { DUE_PLANTS_LIMIT, GENERA_FACET_LIMIT } from './constants';
import { PlantFacets } from './facets';
import { PlantPage } from './page';
import { PlantSearchService } from './search.service';
import {
  buildOrder,
  buildWhere,
  genusExpression,
  nextDueExpression,
} from './query-builder';
import type { SemanticQuery } from './type';
import { PlantSafetyService } from '../../speciesReference/safety/service';
import type { PlantRow } from '../type';

@Injectable()
export class ListRepository {
  constructor(
    @Inject(DATABASE) private readonly database: Database,
    private readonly embedding: SemanticEmbeddingService,
    private readonly latest: LatestWatering,
    private readonly plantMapper: PlantMapper,
    private readonly search: PlantSearchService,
    private readonly safety: PlantSafetyService,
  ) {}

  async findPage(userId: string, args: PlantsArgs): Promise<PlantPage> {
    const relevance = await this.search.relevanceFor(args);
    const semantic = await this.resolveSemantic(userId, args);
    const latest = this.latest.query(userId);
    const where = buildWhere(
      userId,
      args,
      relevance,
      semantic.vector !== undefined,
      this.safety.safeGenera(),
    );
    const order = buildOrder(
      args,
      relevance,
      semantic.vector === undefined
        ? undefined
        : this.search.semanticOrder(semantic.vector),
      latest,
    );

    const rows = await this.selectPageRows(latest, where, order, args);
    const total = rows[0]?.total ?? 0;
    const items = rows.map((row) =>
      this.plantMapper.toPlant({
        id: row.id,
        name: row.name,
        species: row.species,
        description: row.description,
        imageKey: row.imageKey,
        wateringIntervalSummerDays: row.wateringIntervalSummerDays,
        wateringIntervalWinterDays: row.wateringIntervalWinterDays,
        lastWateredOn: row.lastWateredOn,
      }),
    );

    return { items, total, semanticPending: semantic.pending };
  }

  // Powers the "to water today" band. Untracked/never-watered plants have a null
  // next-due, so the `<= current_date` comparison naturally excludes them.
  async findDue(userId: string): Promise<Plant[]> {
    const latest = this.latest.query(userId);
    const nextDue = nextDueExpression(latest);
    const rows = await this.database
      .select({
        id: plant.id,
        name: plant.name,
        species: plant.species,
        description: plant.description,
        imageKey: plant.imageKey,
        wateringIntervalSummerDays: plant.wateringIntervalSummerDays,
        wateringIntervalWinterDays: plant.wateringIntervalWinterDays,
        lastWateredOn: latest.lastWateredOn,
      })
      .from(plant)
      .leftJoin(latest, eq(latest.plantId, plant.id))
      .where(and(eq(plant.userId, userId), sql`${nextDue} <= current_date`))
      .orderBy(sql`${nextDue} asc`, asc(plant.id))
      .limit(DUE_PLANTS_LIMIT);
    return rows.map((row) => this.plantMapper.toPlant(row));
  }

  // Facet counts reflect the owner + search only (not the genus/hasImage
  // filters) so every option stays visible with its count.
  async facets(userId: string, args: PlantsArgs): Promise<PlantFacets> {
    const relevance = await this.search.relevanceFor(args);
    const scope = and(eq(plant.userId, userId), relevance?.where);

    const [genera, [photo]] = await Promise.all([
      this.database
        .select({
          value: genusExpression,
          count: sql<number>`count(*)`.mapWith(Number),
        })
        .from(plant)
        .where(scope)
        .groupBy(genusExpression)
        .orderBy(desc(sql`count(*)`), asc(genusExpression))
        .limit(GENERA_FACET_LIMIT),
      this.database
        .select({
          withImage:
            sql<number>`count(*) filter (where ${plant.imageKey} is not null)`.mapWith(
              Number,
            ),
          withoutImage:
            sql<number>`count(*) filter (where ${plant.imageKey} is null)`.mapWith(
              Number,
            ),
        })
        .from(plant)
        .where(scope),
    ]);

    return {
      genera,
      withImage: photo?.withImage ?? 0,
      withoutImage: photo?.withoutImage ?? 0,
    };
  }

  // Vector comes from a co-located embedder, or (public deploy) async via the worker
  // queue — `pending` then means: rank by keyword for now, front retries.
  private async resolveSemantic(
    userId: string,
    args: PlantsArgs,
  ): Promise<SemanticQuery> {
    const search = args.search?.trim();
    if (
      args.sort !== PlantSortField.SEMANTIC ||
      search === undefined ||
      search === ''
    ) {
      return { vector: undefined, pending: false };
    }
    const resolved = await this.embedding.resolveQueryEmbedding(userId, search);
    return { vector: resolved.vector, pending: resolved.pending };
  }

  // Window `count(*) over()` reports the filtered total in the same round-trip; the 1:1
  // latest-watering join does not inflate it.
  private selectPageRows(
    latest: ReturnType<LatestWatering['query']>,
    where: SQL | undefined,
    order: SQL[],
    args: PlantsArgs,
  ): Promise<(PlantRow & { total: number })[]> {
    return this.database
      .select({
        id: plant.id,
        name: plant.name,
        species: plant.species,
        description: plant.description,
        imageKey: plant.imageKey,
        wateringIntervalSummerDays: plant.wateringIntervalSummerDays,
        wateringIntervalWinterDays: plant.wateringIntervalWinterDays,
        lastWateredOn: latest.lastWateredOn,
        total: sql<number>`count(*) over()`.mapWith(Number),
      })
      .from(plant)
      .leftJoin(latest, eq(latest.plantId, plant.id))
      .where(where)
      .orderBy(...order)
      .limit(args.limit)
      .offset(args.offset);
  }
}
