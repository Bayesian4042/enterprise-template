import { Module } from '@nestjs/common';
import { appConfig, type AppConfig } from '@/config/app.config.js';
import { AccountsController } from '@/modules/projects/controllers/accounts.controller.js';
import { PipelineController } from '@/modules/projects/controllers/pipeline.controller.js';
import { ProjectsController } from '@/modules/projects/controllers/projects.controller.js';
import { TeamController } from '@/modules/projects/controllers/team.controller.js';
import { ProjectRepository } from '@/modules/projects/infrastructure/project.repository.js';
import {
  NoPreSalesAdapter,
  SamplePreSalesAdapter,
} from '@/modules/projects/infrastructure/sample-pre-sales.adapter.js';
import { PreSalesPort } from '@/modules/projects/ports/pre-sales.port.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import { ProjectsService } from '@/modules/projects/services/projects.service.js';
import { DecideChangeUseCase } from '@/modules/projects/services/use-cases/decide-change.use-case.js';
import { GetAccountUseCase } from '@/modules/projects/services/use-cases/get-account.use-case.js';
import { GetChangeUseCase } from '@/modules/projects/services/use-cases/get-change.use-case.js';
import { GetProjectUseCase } from '@/modules/projects/services/use-cases/get-project.use-case.js';
import { ListAccountsUseCase } from '@/modules/projects/services/use-cases/list-accounts.use-case.js';
import { ListPipelineUseCase } from '@/modules/projects/services/use-cases/list-pipeline.use-case.js';
import { ListProjectsUseCase } from '@/modules/projects/services/use-cases/list-projects.use-case.js';
import { ListTeamUseCase } from '@/modules/projects/services/use-cases/list-team.use-case.js';
import { ProjectAccess } from '@/modules/projects/services/use-cases/project-access.js';
import { ProposeOptionUseCase } from '@/modules/projects/services/use-cases/propose-option.use-case.js';
import { SubmitChangeUseCase } from '@/modules/projects/services/use-cases/submit-change.use-case.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [
    ProjectsController,
    AccountsController,
    TeamController,
    PipelineController,
  ],
  providers: [
    ProjectsService,
    ProjectAccess,
    ListProjectsUseCase,
    ListTeamUseCase,
    ListPipelineUseCase,
    ListAccountsUseCase,
    GetAccountUseCase,
    GetProjectUseCase,
    GetChangeUseCase,
    ProposeOptionUseCase,
    SubmitChangeUseCase,
    DecideChangeUseCase,
    { provide: ProjectRepositoryPort, useClass: ProjectRepository },
    {
      // Sample deals only in development, until the pre-sales API is connected.
      provide: PreSalesPort,
      inject: [appConfig.KEY],
      useFactory: (app: Pick<AppConfig, 'env'>) =>
        app.env === 'development'
          ? new SamplePreSalesAdapter()
          : new NoPreSalesAdapter(),
    },
  ],
  exports: [ProjectsService],
})
export class ProjectsModule {}
