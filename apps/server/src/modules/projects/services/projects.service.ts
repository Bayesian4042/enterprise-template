import { Injectable } from '@nestjs/common';
import type { Verdict } from '@/modules/projects/domain/change-request.entity.js';
import type { OptionKey } from '@/modules/projects/domain/scenarios.js';
import type {
  ChangeDto,
  ProjectDto,
  ProjectSummaryDto,
} from '@/modules/projects/services/dto/project.dto.js';
import { DecideChangeUseCase } from '@/modules/projects/services/use-cases/decide-change.use-case.js';
import { GetChangeUseCase } from '@/modules/projects/services/use-cases/get-change.use-case.js';
import { GetProjectUseCase } from '@/modules/projects/services/use-cases/get-project.use-case.js';
import { ListProjectsUseCase } from '@/modules/projects/services/use-cases/list-projects.use-case.js';
import { ProposeOptionUseCase } from '@/modules/projects/services/use-cases/propose-option.use-case.js';
import { SubmitChangeUseCase } from '@/modules/projects/services/use-cases/submit-change.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

type ChangeIds = { projectId: string; changeId: string };

@Injectable()
export class ProjectsService {
  constructor(
    private readonly listProjects: ListProjectsUseCase,
    private readonly getProject: GetProjectUseCase,
    private readonly getChange: GetChangeUseCase,
    private readonly proposeOption: ProposeOptionUseCase,
    private readonly submitChange: SubmitChangeUseCase,
    private readonly decideChange: DecideChangeUseCase,
  ) {}

  list(actor: AuthUser): Promise<ProjectSummaryDto[]> {
    return this.listProjects.execute(actor);
  }

  find(actor: AuthUser, projectId: string): Promise<ProjectDto> {
    return this.getProject.execute(actor, projectId);
  }

  findChange(actor: AuthUser, ids: ChangeIds): Promise<ChangeDto> {
    return this.getChange.execute(actor, ids.projectId, ids.changeId);
  }

  propose(
    actor: AuthUser,
    ids: ChangeIds,
    input: { option: OptionKey; expectedVersion: number },
  ): Promise<ChangeDto> {
    return this.proposeOption.execute(actor, ids, input);
  }

  submit(
    actor: AuthUser,
    ids: ChangeIds,
    expectedVersion: number,
  ): Promise<ChangeDto> {
    return this.submitChange.execute(actor, ids, expectedVersion);
  }

  decide(
    actor: AuthUser,
    ids: ChangeIds,
    input: { verdict: Verdict; reason?: string; expectedVersion: number },
  ): Promise<ChangeDto> {
    return this.decideChange.execute(actor, ids, input);
  }
}
