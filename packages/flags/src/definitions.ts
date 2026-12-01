export const FLAG_TYPES = [
  'release',
  'experiment',
  'ops',
  'permission',
] as const;

export type FlagType = (typeof FLAG_TYPES)[number];

export const FLAG_APPS = ['web', 'server', 'docs'] as const;

export type FlagApp = (typeof FLAG_APPS)[number];

export const FLAG_ENVIRONMENTS = ['development', 'test', 'production'] as const;

export type FlagEnvironment = (typeof FLAG_ENVIRONMENTS)[number];

export interface FlagDefinition {
  key: string;
  type: FlagType;
  owner: string;
  createdDate: string;
  expectedRemovalDate: string | null;
  apps: readonly FlagApp[];
  description: string;
  /** When set, the flag is on only in these environments and cannot be toggled. */
  environments?: readonly FlagEnvironment[];
}

export const FLAGS = {
  OPS_MAINTENANCE: {
    key: 'ops_maintenance',
    type: 'ops',
    owner: 'platform',
    createdDate: '2026-11-30',
    expectedRemovalDate: null,
    apps: ['web'],
    description: 'Kill switch that shows a maintenance notice.',
  },
  DEV_EMAIL_PASSWORD: {
    key: 'ops_dev_email_password',
    type: 'ops',
    owner: 'platform',
    createdDate: '2026-11-30',
    expectedRemovalDate: null,
    apps: ['web', 'server'],
    environments: ['development'],
    description: 'Email and password sign-in for local testing.',
  },
} as const satisfies Record<string, FlagDefinition>;

export type FlagName = keyof typeof FLAGS;
