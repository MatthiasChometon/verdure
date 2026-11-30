import { BackgroundInfrastructureModule } from '../background/module';
import { BackgroundTasks } from '../background/service';
import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { clientProvider } from './client.provider';
import { databaseProvider } from './database.provider';
import { DATABASE, DATABASE_CLIENT, type DatabaseClient } from './token';

@Global()
@Module({
  imports: [BackgroundInfrastructureModule],
  providers: [clientProvider, databaseProvider],
  exports: [DATABASE],
})
export class DatabaseInfrastructureModule implements OnModuleDestroy {
  constructor(
    @Inject(DATABASE_CLIENT) private readonly client: DatabaseClient,
    private readonly background: BackgroundTasks,
  ) {}

  async onModuleDestroy(): Promise<void> {
    // Work still in flight (a mail, an announcement) reads the database.
    await this.background.idle();
    await this.client.end();
  }
}
