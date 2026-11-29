import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import {
  DATABASE,
  type Database,
} from '../../../infrastructure/database/token';
import { insertedRow } from '../../../infrastructure/database/inserted-row';
import { LatestWatering } from '../latest-watering';
import { Plant } from '../model';
import { PlantMapper } from '../mapper';
import { plant } from '../schema';
import { PlantEmbeddingWriter } from './embedding-writer';
import { CreatePlantInput, UpdatePlantInput } from './input';
import {
  toEmbeddingRequest,
  toInsertValues,
  toNewPlantRow,
  toUpdateValues,
} from './mapper';

@Injectable()
export class SaveRepository {
  constructor(
    @Inject(DATABASE) private readonly database: Database,
    private readonly latest: LatestWatering,
    private readonly plantMapper: PlantMapper,
    private readonly embeddingWriter: PlantEmbeddingWriter,
  ) {}

  async create(userId: string, input: CreatePlantInput): Promise<Plant> {
    const created = insertedRow(
      await this.database
        .insert(plant)
        .values(toInsertValues(userId, input))
        .returning(),
    );
    // Embed in the background — the save returns immediately.
    this.embeddingWriter.schedule(
      toEmbeddingRequest(created.id, userId, input),
    );
    return this.plantMapper.toPlant(toNewPlantRow(created));
  }

  async update(userId: string, input: UpdatePlantInput): Promise<Plant> {
    const values = toUpdateValues(input);
    const [updated] = await this.database
      .update(plant)
      .set(values)
      .where(and(eq(plant.id, input.id), eq(plant.userId, userId)))
      .returning({ id: plant.id });
    if (updated === undefined) {
      throw new NotFoundException('Plant not found.');
    }
    // Re-embed in the background — the update returns immediately.
    this.embeddingWriter.schedule(toEmbeddingRequest(input.id, userId, input));
    // The row select needs the joined lastWateredOn, which `returning()` above
    // cannot provide — a second read is the simplest way to get it.
    const result = await this.findById(userId, input.id);
    if (result === undefined) {
      throw new NotFoundException('Plant not found.');
    }
    return result;
  }

  async delete(
    userId: string,
    id: string,
  ): Promise<{ imageKey: string | null } | undefined> {
    // watering_event rows cascade-delete with the plant (FK onDelete: cascade).
    const [deleted] = await this.database
      .delete(plant)
      .where(and(eq(plant.id, id), eq(plant.userId, userId)))
      .returning({ imageKey: plant.imageKey });
    return deleted;
  }

  // Every plant name the user already owns, used to guarantee a suggested
  // nickname is not a duplicate.
  async namesOf(userId: string): Promise<string[]> {
    const rows = await this.database
      .select({ name: plant.name })
      .from(plant)
      .where(eq(plant.userId, userId));
    return rows.map((row) => row.name);
  }

  async findById(userId: string, id: string): Promise<Plant | undefined> {
    const latest = this.latest.query(userId);
    const [row] = await this.database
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
      .where(and(eq(plant.id, id), eq(plant.userId, userId)))
      .limit(1);
    if (row === undefined) {
      return;
    }
    return this.plantMapper.toPlant(row);
  }
}
