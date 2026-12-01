import { Injectable } from '@nestjs/common';
import type { FlagName } from '@repo/flags';
import type { FeatureFlagDto } from '@/modules/feature-flags/services/dto/feature-flag.dto.js';
import { EvaluateFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/evaluate-feature-flag.use-case.js';
import { ListFeatureFlagsUseCase } from '@/modules/feature-flags/services/use-cases/list-feature-flags.use-case.js';
import { SetFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/set-feature-flag.use-case.js';

@Injectable()
export class FeatureFlagsService {
  constructor(
    private readonly listFeatureFlags: ListFeatureFlagsUseCase,
    private readonly setFeatureFlag: SetFeatureFlagUseCase,
    private readonly evaluateFeatureFlag: EvaluateFeatureFlagUseCase,
  ) {}

  list(): Promise<FeatureFlagDto[]> {
    return this.listFeatureFlags.execute();
  }

  setEnabled(key: string, enabled: boolean): Promise<FeatureFlagDto> {
    return this.setFeatureFlag.execute(key, enabled);
  }

  isEnabled(name: FlagName): Promise<boolean> {
    return this.evaluateFeatureFlag.execute(name);
  }
}
