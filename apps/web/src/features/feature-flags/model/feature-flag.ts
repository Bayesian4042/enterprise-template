import type { FlagType } from '@repo/flags';

export interface FeatureFlag {
  key: string;
  type: FlagType;
  description: string;
  owner: string;
  apps: string[];
  enabled: boolean;
  adjustable: boolean;
  expectedRemovalDate: string | null;
  updatedAt: string | null;
}
