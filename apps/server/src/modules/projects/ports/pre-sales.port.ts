import type { Deal } from '@/modules/projects/domain/deal.js';

export abstract class PreSalesPort {
  abstract dealsFor(workspaceId: string): Promise<Deal[]>;
}
