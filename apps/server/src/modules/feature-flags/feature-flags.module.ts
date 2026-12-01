import { Module } from '@nestjs/common';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { FeatureFlagsController } from '@/modules/feature-flags/controllers/feature-flags.controller.js';
import { FeatureFlagRepository } from '@/modules/feature-flags/infrastructure/feature-flag.repository.js';
import { FeatureFlagsService } from '@/modules/feature-flags/services/feature-flags.service.js';
import { EvaluateFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/evaluate-feature-flag.use-case.js';
import { ListFeatureFlagsUseCase } from '@/modules/feature-flags/services/use-cases/list-feature-flags.use-case.js';
import { SetFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/set-feature-flag.use-case.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FeatureFlagsController],
  providers: [
    FeatureFlagsService,
    ListFeatureFlagsUseCase,
    SetFeatureFlagUseCase,
    EvaluateFeatureFlagUseCase,
    FeatureFlagRepository,
  ],
  exports: [FeatureFlagsService],
})
export class FeatureFlagsModule {}
