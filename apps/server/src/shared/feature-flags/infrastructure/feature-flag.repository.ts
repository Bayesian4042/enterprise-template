import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/database/prisma.service.js';
import type {
  FeatureFlagRepositoryPort,
  StoredFlag,
} from '@/shared/feature-flags/ports/feature-flag.repository.port.js';

@Injectable()
export class FeatureFlagRepository implements FeatureFlagRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<StoredFlag[]> {
    const records = await this.prisma.client.featureFlag.findMany();

    return records.map((record) => ({
      key: record.key,
      enabled: record.enabled,
      updatedAt: record.updatedAt,
    }));
  }

  async findByKey(key: string): Promise<StoredFlag | null> {
    const record = await this.prisma.client.featureFlag.findUnique({
      where: { key },
    });

    if (!record) {
      return null;
    }

    return {
      key: record.key,
      enabled: record.enabled,
      updatedAt: record.updatedAt,
    };
  }

  async save(key: string, enabled: boolean): Promise<StoredFlag> {
    const record = await this.prisma.client.featureFlag.upsert({
      where: { key },
      create: { key, enabled },
      update: { enabled },
    });

    return {
      key: record.key,
      enabled: record.enabled,
      updatedAt: record.updatedAt,
    };
  }
}
