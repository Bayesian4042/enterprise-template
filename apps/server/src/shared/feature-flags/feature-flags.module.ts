import { Module } from '@nestjs/common';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { FeatureFlagsController } from '@/shared/feature-flags/controllers/feature-flags.controller.js';
import { FeatureFlagRepository } from '@/shared/feature-flags/infrastructure/feature-flag.repository.js';
import { FeatureFlagRepositoryPort } from '@/shared/feature-flags/ports/feature-flag.repository.port.js';
import { FeatureFlagsService } from '@/shared/feature-flags/services/feature-flags.service.js';
import { EvaluateFeatureFlagUseCase } from '@/shared/feature-flags/services/use-cases/evaluate-feature-flag.use-case.js';
import { ListFeatureFlagsUseCase } from '@/shared/feature-flags/services/use-cases/list-feature-flags.use-case.js';
import { SetFeatureFlagUseCase } from '@/shared/feature-flags/services/use-cases/set-feature-flag.use-case.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FeatureFlagsController],
  providers: [
    FeatureFlagsService,
    ListFeatureFlagsUseCase,
    SetFeatureFlagUseCase,
    EvaluateFeatureFlagUseCase,
    { provide: FeatureFlagRepositoryPort, useClass: FeatureFlagRepository },
  ],
  exports: [FeatureFlagsService],
})
export class FeatureFlagsModule {}
