import { Injectable } from '@nestjs/common';
import { canPropose } from '@/modules/projects/domain/change-request.entity.js';
import { liveComparison } from '@/modules/projects/domain/project.js';
import type { OptionKey } from '@/modules/projects/domain/scenarios.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import type { ChangeDto } from '@/modules/projects/services/dto/project.dto.js';
import { toChangeDto } from '@/modules/projects/services/project.presenter.js';
import {
  asHttp,
  forbidUnless,
  ProjectAccess,
} from '@/modules/projects/services/use-cases/project-access.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class ProposeOptionUseCase {
  constructor(
    private readonly access: ProjectAccess,
    private readonly projects: ProjectRepositoryPort,
    private readonly audit: AuditService,
  ) {}

  async execute(
    actor: AuthUser,
    ids: { projectId: string; changeId: string },
    input: { option: OptionKey; expectedVersion: number },
  ): Promise<ChangeDto> {
    const { viewer, project, detail } = await this.access.openChange(
      actor.id,
      ids.projectId,
      ids.changeId,
    );

    forbidUnless(
      canPropose(viewer),
      'Only the project manager proposes an option',
    );

    const comparison = liveComparison(project, detail.extraHours);
    const scenario = comparison.scenarios.find(
      (item) => item.key === input.option,
    );

    await asHttp(async () => {
      const change = detail.change.propose(
        input.option,
        input.expectedVersion,
        comparison,
      );

      await this.projects.saveChange({
        change,
        expected: {
          state: detail.change.state,
          proposalVersion: detail.change.proposalVersion,
        },
        frozen: null,
        event: {
          personId: viewer.id,
          action: 'proposed',
          detail: `Proposed “${scenario?.title}”. A saved proposal is not client consent.`,
        },
      });
    });

    this.audit.record({
      action: 'changes.proposed',
      actorId: actor.id,
      target: { type: 'ChangeRequest', id: ids.changeId },
      metadata: { option: input.option },
    });

    const fresh = await this.access.reload(ids.projectId, ids.changeId);

    return toChangeDto(fresh.project, fresh.detail, viewer);
  }
}
