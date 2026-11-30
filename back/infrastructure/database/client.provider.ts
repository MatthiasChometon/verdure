import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import postgres from 'postgres';
import { DATABASE_CLIENT, type DatabaseClient } from './token';

export const clientProvider: Provider = {
  provide: DATABASE_CLIENT,
  useFactory: (config: ConfigService): DatabaseClient =>
    postgres(config.getOrThrow<string>('DATABASE_URL')),
  inject: [ConfigService],
};
