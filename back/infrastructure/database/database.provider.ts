import { Provider } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/postgres-js';
import {
  DATABASE,
  DATABASE_CLIENT,
  type Database,
  type DatabaseClient,
} from './token';

export const databaseProvider: Provider = {
  provide: DATABASE,
  useFactory: (client: DatabaseClient): Database => drizzle({ client }),
  inject: [DATABASE_CLIENT],
};
