import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { createPrismaClient, PrismaClient } from '@repo/database';
import {
  databaseConfig,
  type DatabaseConfig,
} from '@/shared/database/config/database.config.js';

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: PrismaClient;

  constructor(@Inject(databaseConfig.KEY) database: DatabaseConfig) {
    this.client = createPrismaClient(database.url);
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
  }
}
