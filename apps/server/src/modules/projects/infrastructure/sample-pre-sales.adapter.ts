import { Injectable } from '@nestjs/common';
import type { Deal } from '@/modules/projects/domain/deal.js';
import { PreSalesPort } from '@/modules/projects/ports/pre-sales.port.js';

const LAKH_PAISE = 10_000_000;
const SOURCE = 'Sample pre-sales feed';

// Development stand-in for the pre-sales platform until its API is connected.
// Bound only when NODE_ENV is development; production has no sample deals.
@Injectable()
export class SamplePreSalesAdapter extends PreSalesPort {
  async dealsFor(workspaceId: string): Promise<Deal[]> {
    const syncedAt = new Date(Date.now() - 5 * 60_000);

    return [
      {
        id: `${workspaceId}-deal-kitchen`,
        name: 'Kitchen Ops Pilot',
        clientName: 'Compass Group',
        stageKey: 'contracting',
        expectedSignDate: '2027-01-20',
        estimateHours: 480,
        pricePaise: 12 * LAKH_PAISE,
        estimatedCostPaise: 8.4 * LAKH_PAISE,
        solutionLead: 'Clara Vogel',
        note: 'SOW with client legal',
        source: SOURCE,
        syncedAt,
      },
      {
        id: `${workspaceId}-deal-returns`,
        name: 'Returns Automation',
        clientName: 'Nordic Retail',
        stageKey: 'pre_sales',
        expectedSignDate: '2027-02-10',
        estimateHours: 960,
        pricePaise: 22 * LAKH_PAISE,
        estimatedCostPaise: 16.8 * LAKH_PAISE,
        solutionLead: 'Clara Vogel',
        note: 'Estimate under review',
        source: SOURCE,
        syncedAt,
      },
    ];
  }
}

@Injectable()
export class NoPreSalesAdapter extends PreSalesPort {
  async dealsFor(): Promise<Deal[]> {
    return [];
  }
}
