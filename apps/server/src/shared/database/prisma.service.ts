import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPrismaClient, PrismaClient } from '@repo/database';
import type { AppConfig } from '@/shared/config/configuration.js';

/**
 * The only place in this service that creates a Prisma Client.
 * Repositories inject this service and use `prisma.client`.
 */
@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client: PrismaClient;

  constructor(config: ConfigService<AppConfig, true>) {
    this.client = createPrismaClient(
      config.get('database', { infer: true }).url,
    );
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.$disconnect();
  }
}
