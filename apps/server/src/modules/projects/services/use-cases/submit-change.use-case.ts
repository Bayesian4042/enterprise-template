import { Injectable } from '@nestjs/common';
import { canPropose } from '@/modules/projects/domain/change-request.entity.js';
import { whoCan } from '@/modules/projects/domain/person.js';
import {
  currentBaseline,
  liveComparison,
} from '@/modules/projects/domain/project.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import type { ChangeDto } from '@/modules/projects/services/dto/project.dto.js';
import {
  requiredSteps,
  toChangeDto,
} from '@/modules/projects/services/project.presenter.js';
import {
  asHttp,
  forbidUnless,
  ProjectAccess,
} from '@/modules/projects/services/use-cases/project-access.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class SubmitChangeUseCase {
  constructor(
    private readonly access: ProjectAccess,
    private readonly projects: ProjectRepositoryPort,
    private readonly audit: AuditService,
  ) {}

  async execute(
    actor: AuthUser,
    ids: { projectId: string; changeId: string },
    expectedVersion: number,
  ): Promise<ChangeDto> {
    const { viewer, project, detail } = await this.access.openChange(
      actor.id,
      ids.projectId,
      ids.changeId,
    );

    forbidUnless(
      canPropose(viewer),
      'Only the project manager asks for approval',
    );

    const comparison = liveComparison(project, detail.extraHours);
    const baseline = currentBaseline(project);

    await asHttp(async () => {
      const change = detail.change.submit(expectedVersion, baseline.version);
      const roles = requiredSteps(comparison, change.proposedOption)
        .map((rule) => whoCan(project.roles, rule.needs))
        .join(' and ');

      await this.projects.saveChange({
        change,
        expected: {
          state: detail.change.state,
          proposalVersion: detail.change.proposalVersion,
        },
        frozen: comparison,
        event: {
          personId: viewer.id,
          action: 'submitted',
          detail: `Froze the comparison against baseline v${baseline.version} and asked ${roles} to decide.`,
        },
      });
    });

    this.audit.record({
      action: 'changes.submitted',
      actorId: actor.id,
      target: { type: 'ChangeRequest', id: ids.changeId },
      metadata: { baselineVersion: baseline.version },
    });

    const fresh = await this.access.reload(ids.projectId, ids.changeId);

    return toChangeDto(fresh.project, fresh.detail, viewer);
  }
}
