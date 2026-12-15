import { Injectable } from '@nestjs/common';
import { marginBp } from '@/modules/projects/domain/money.js';
import { seesFinancials } from '@/modules/projects/domain/person.js';
import { stageOf } from '@/modules/projects/domain/stages.js';
import { PreSalesPort } from '@/modules/projects/ports/pre-sales.port.js';
import { ProjectRepositoryPort } from '@/modules/projects/ports/project.repository.port.js';
import type { DealDto } from '@/modules/projects/services/dto/project.dto.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

const DEFAULT_TARGET_MARGIN_BP = 3_000;

// Deals coming toward delivery. Internal people only: clients never see
// another client's pipeline, or their own before it is signed.
@Injectable()
export class ListPipelineUseCase {
  constructor(
    private readonly projects: ProjectRepositoryPort,
    private readonly preSales: PreSalesPort,
  ) {}

  async execute(actor: AuthUser): Promise<DealDto[]> {
    const workspaces = await this.projects.findWorkspacesForUser(actor.id);
    const visible = workspaces.filter(
      ({ viewer }) => viewer.side === 'internal',
    );
    const deals = await Promise.all(
      visible.map(async ({ id, viewer, projects }) => {
        const target = projects[0]?.targetMarginBp ?? DEFAULT_TARGET_MARGIN_BP;
        const financials = seesFinancials(viewer);

        return (await this.preSales.dealsFor(id)).map((deal) => ({
          id: deal.id,
          name: deal.name,
          clientName: deal.clientName,
          stagePosition: stageOf(deal.stageKey),
          expectedSignDate: deal.expectedSignDate,
          estimateHours: deal.estimateHours,
          pricePaise: financials ? deal.pricePaise : null,
          marginBp: financials
            ? marginBp(deal.pricePaise, deal.estimatedCostPaise)
            : null,
          targetMarginBp: financials ? target : null,
          solutionLead: deal.solutionLead,
          note: deal.note,
          source: deal.source,
          syncedAt: deal.syncedAt.toISOString(),
        }));
      }),
    );

    return deals.flat();
  }
}
