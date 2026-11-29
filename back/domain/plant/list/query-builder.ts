import { type SQL, and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import type { LatestWatering } from '../latest-watering';
import { plant } from '../schema';
import { PlantsArgs } from './args';
import { PlantSortField, SortDirection } from './enum';
import type { Relevance } from './type';

type LatestQuery = ReturnType<LatestWatering['query']>;

// SQL mirror of PlantGenus.of() — runs at the database for filtering/grouping, keep in sync.
export const genusExpression = sql<string>`lower(split_part(${plant.species}, ' ', 1))`;

// SQL mirror of WateringScheduleService.nextDue() — keep both in sync so sorting and
// the "due today" band match the shown due date.
export const nextDueExpression = (latest: LatestQuery): SQL => {
  const lastWateredOn = latest.lastWateredOn;
  const interval = sql`(case when extract(month from ${lastWateredOn}) between 4 and 9 then ${plant.wateringIntervalSummerDays} else ${plant.wateringIntervalWinterDays} end)`;
  const factor = sql`(case when extract(month from ${lastWateredOn}) in (12, 1, 2) then 1.5 when extract(month from ${lastWateredOn}) in (3, 10, 11) then 1.2 else 1 end)`;
  return sql`(${lastWateredOn} + round(${interval} * ${factor})::int)`;
};

const buildFilters = (args: PlantsArgs, safeGenera: string[]): SQL[] => {
  const conditions: SQL[] = [];
  if (args.genus !== undefined && args.genus !== '') {
    conditions.push(sql`${genusExpression} = lower(${args.genus})`);
  }
  if (args.hasImage !== undefined) {
    conditions.push(
      args.hasImage
        ? sql`${plant.imageKey} is not null`
        : sql`${plant.imageKey} is null`,
    );
  }
  if (args.petSafe === true) {
    conditions.push(
      safeGenera.length > 0 ? inArray(genusExpression, safeGenera) : sql`false`,
    );
  }
  return conditions;
};

export const buildWhere = (
  userId: string,
  args: PlantsArgs,
  relevance: Relevance | undefined,
  isSemantic: boolean,
  safeGenera: string[],
): SQL | undefined =>
  and(
    eq(plant.userId, userId),
    // Semantic ranks the whole collection, so it skips the keyword filter.
    isSemantic ? undefined : relevance?.where,
    ...buildFilters(args, safeGenera),
  );

// WATERING and SEMANTIC are handled by buildOrder before reaching here (they
// need the joined last-watering column / a resolved embedding).
const buildDefaultOrder = (
  args: PlantsArgs,
  relevance: Relevance | undefined,
): SQL[] => {
  if (
    args.sort === PlantSortField.RELEVANCE ||
    args.sort === PlantSortField.SEMANTIC
  ) {
    // Order by relevance while searching; fall back to newest-first when
    // simply browsing the collection.
    const primary =
      relevance !== undefined ? desc(relevance.rank) : desc(plant.createdAt);
    return [primary, asc(plant.id)];
  }

  const column = {
    [PlantSortField.RELEVANCE]: plant.createdAt,
    [PlantSortField.SEMANTIC]: plant.createdAt,
    [PlantSortField.NAME]: plant.name,
    [PlantSortField.SPECIES]: plant.species,
    [PlantSortField.CREATED_AT]: plant.createdAt,
    [PlantSortField.WATERING]: plant.createdAt,
  }[args.sort];
  const primary =
    args.direction === SortDirection.DESC ? desc(column) : asc(column);
  return [primary, asc(plant.id)];
};

// Needs the joined last-watering column, hence handled here rather than in buildDefaultOrder.
export const buildOrder = (
  args: PlantsArgs,
  relevance: Relevance | undefined,
  semanticOrder: SQL | undefined,
  latest: LatestQuery,
): SQL[] => {
  if (semanticOrder !== undefined) {
    return [semanticOrder, asc(plant.id)];
  }
  if (args.sort === PlantSortField.WATERING) {
    return [sql`${nextDueExpression(latest)} asc nulls last`, asc(plant.id)];
  }
  return buildDefaultOrder(args, relevance);
};
