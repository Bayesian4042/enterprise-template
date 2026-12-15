import type { IsoDate } from '@/modules/projects/domain/working-calendar.js';

export interface Deal {
  id: string;
  name: string;
  clientName: string;
  stageKey: 'pre_sales' | 'contracting';
  expectedSignDate: IsoDate;
  estimateHours: number;
  pricePaise: number;
  estimatedCostPaise: number;
  solutionLead: string;
  note: string;
  source: string;
  syncedAt: Date;
}
