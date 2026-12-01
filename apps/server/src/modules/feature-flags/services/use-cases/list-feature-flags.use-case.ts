import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { flagCatalog } from '@repo/flags';
import type { AppConfig } from '@/shared/config/configuration.js';
import { FeatureFlagRepository } from '@/modules/feature-flags/infrastructure/feature-flag.repository.js';
import {
  toFeatureFlagDto,
  type FeatureFlagDto,
} from '@/modules/feature-flags/services/dto/feature-flag.dto.js';

@Injectable()
export class ListFeatureFlagsUseCase {
  constructor(
    private readonly flags: FeatureFlagRepository,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  async execute(): Promise<FeatureFlagDto[]> {
    const stored = await this.flags.findAll();
    const byKey = new Map(stored.map((flag) => [flag.key, flag]));
    const env = this.config.get('app', { infer: true }).env;

    return flagCatalog().map((flag) => {
      if (flag.environments) {
        const enabled = flag.environments.some((allowed) => allowed === env);

        return toFeatureFlagDto(flag, enabled, null, false);
      }

      const row = byKey.get(flag.key);

      return toFeatureFlagDto(
        flag,
        row?.enabled ?? false,
        row?.updatedAt ?? null,
        true,
      );
    });
  }
}
