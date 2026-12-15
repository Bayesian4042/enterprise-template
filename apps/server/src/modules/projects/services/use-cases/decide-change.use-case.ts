import { Injectable } from '@nestjs/common';
import type { Verdict } from '@/modules/projects/domain/change-request.entity.js';
import {
  comparisonFor,
  currentBaseline,
} from '@/modules/projects/domain/project.js';
import {
  ProjectRepositoryPort,
  type ChangeUpdate,
} from '@/modules/projects/ports/project.repository.port.js';
import type { ChangeDto } from '@/modules/projects/services/dto/project.dto.js';
import {
  requiredSteps,
  toChangeDto,
} from '@/modules/projects/services/project.presenter.js';
import {
  asHttp,
  ProjectAccess,
} from '@/modules/projects/services/use-cases/project-access.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

@Injectable()
export class DecideChangeUseCase {
  constructor(
    private readonly access: ProjectAccess,
    private readonly projects: ProjectRepositoryPort,
    private readonly audit: AuditService,
  ) {}

  async execute(
    actor: AuthUser,
    ids: { projectId: string; changeId: string },
    input: { verdict: Verdict; reason?: string; expectedVersion: number },
  ): Promise<ChangeDto> {
    const { viewer, project, detail } = await this.access.openChange(
      actor.id,
      ids.projectId,
      ids.changeId,
    );
    const comparison = comparisonFor(project, detail);
    const baseline = currentBaseline(project);
    const required = requiredSteps(comparison, detail.change.proposedOption);
    const scenario = comparison.scenarios.find(
      (item) => item.key === detail.change.proposedOption,
    );
    const reason = input.reason?.trim() || null;

    const change = await asHttp(async () => {
      const { change: decided, step } = detail.change.decide({
        person: viewer,
        verdict: input.verdict,
        reason,
        expectedVersion: input.expectedVersion,
        currentBaselineVersion: baseline.version,
        required,
        approvals: detail.approvals,
      });
      const update: ChangeUpdate = {
        change: decided,
        expected: {
          state: detail.change.state,
          proposalVersion: detail.change.proposalVersion,
        },
        approval: {
          step,
          roleLabel: viewer.role.label,
          personId: viewer.id,
          decision: input.verdict,
          reason,
        },
        event: {
          personId: viewer.id,
          action: input.verdict === 'approve' ? 'approved' : 'rejected',
          detail:
            input.verdict === 'approve'
              ? `Approved “${scenario?.title}”.`
              : `Rejected “${scenario?.title}”: ${reason}. Baseline v${baseline.version} stays.`,
        },
      };

      if (decided.state === 'approved' && scenario) {
        const { hours, costPaise, contractPaise, finishDate } =
          scenario.outcome;

        update.baseline = {
          version: baseline.version + 1,
          hours,
          costPaise,
          contractPaise,
          finishDate,
          reason: `${detail.code} approved: ${scenario.title}`,
          personId: viewer.id,
        };
        update.deferPackages = scenario.deferredPackages;
        update.event.detail += ` All approvals in. Baseline v${baseline.version + 1} is now the plan.`;
      }

      await this.projects.saveChange(update);

      return decided;
    });

    this.audit.record({
      action: `changes.${change.state === 'approved' ? 'applied' : input.verdict === 'approve' ? 'approved' : 'rejected'}`,
      actorId: actor.id,
      target: { type: 'ChangeRequest', id: ids.changeId },
      metadata: {
        role: viewer.role.key,
        proposalVersion: change.proposalVersion,
      },
    });

    const fresh = await this.access.reload(ids.projectId, ids.changeId);

    return toChangeDto(fresh.project, fresh.detail, viewer);
  }
}
