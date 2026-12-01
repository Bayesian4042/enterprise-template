import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FLAGS, flagByKey, isEnabledForEnv, type FlagName } from '@repo/flags';
import type { AppConfig } from '@/shared/config/configuration.js';
import { FeatureFlagRepository } from '@/modules/feature-flags/infrastructure/feature-flag.repository.js';

@Injectable()
export class EvaluateFeatureFlagUseCase {
  constructor(
    private readonly flags: FeatureFlagRepository,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  async execute(name: FlagName): Promise<boolean> {
    const defined = flagByKey(FLAGS[name].key);

    if (defined?.environments) {
      return isEnabledForEnv(name, this.config.get('app', { infer: true }).env);
    }

    const stored = await this.flags.findByKey(FLAGS[name].key);

    return stored?.enabled ?? false;
  }
}
