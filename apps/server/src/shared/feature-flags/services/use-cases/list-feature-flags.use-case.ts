import { Inject, Injectable } from '@nestjs/common';
import { flagCatalog } from '@repo/flags';
import { appConfig, type AppConfig } from '@/config/app.config.js';
import { FeatureFlagRepositoryPort } from '@/shared/feature-flags/ports/feature-flag.repository.port.js';
import {
  toFeatureFlagDto,
  type FeatureFlagDto,
} from '@/shared/feature-flags/services/dto/feature-flag.dto.js';

@Injectable()
export class ListFeatureFlagsUseCase {
  constructor(
    private readonly flags: FeatureFlagRepositoryPort,
    @Inject(appConfig.KEY) private readonly app: Pick<AppConfig, 'env'>,
  ) {}

  async execute(): Promise<FeatureFlagDto[]> {
    const stored = await this.flags.findAll();
    const byKey = new Map(stored.map((flag) => [flag.key, flag]));
    const env = this.app.env;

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
