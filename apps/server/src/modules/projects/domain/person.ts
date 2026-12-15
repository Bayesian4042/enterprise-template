// Roles are workspace data: their names and responsibilities can change.
// Capabilities are fixed in code, and every permission check uses them, so
// renaming or reshaping a role can never silently widen access.

export const CAPABILITIES = [
  'propose_change',
  'approve_commercial',
  'approve_money',
  'client_consent',
  'see_financials',
] as const;

export type Capability = (typeof CAPABILITIES)[number];

export type Side = 'internal' | 'client';

// The side a capability belongs to. A client-side person never holds an
// internal capability, whatever their role says, so a configuration mistake
// cannot expose cost or margin to a client.
const CAPABILITY_SIDE: Record<Capability, Side> = {
  propose_change: 'internal',
  approve_commercial: 'internal',
  approve_money: 'internal',
  client_consent: 'client',
  see_financials: 'internal',
};

export interface Role {
  key: string;
  label: string;
  side: Side;
  capabilities: Capability[];
}

export interface Person {
  id: string;
  name: string;
  side: Side;
  role: Role;
  // The client organisation a client-side person belongs to.
  clientId?: string | null;
}

export function can(person: Person, capability: Capability): boolean {
  return (
    CAPABILITY_SIDE[capability] === person.side &&
    person.role.capabilities.includes(capability)
  );
}

function roleCan(role: Role, capability: Capability): boolean {
  return (
    CAPABILITY_SIDE[capability] === role.side &&
    role.capabilities.includes(capability)
  );
}

// "Sales lead" or "Sales lead or Heizen lead": who may act, in workspace terms.
export function whoCan(roles: Role[], capability: Capability): string {
  const labels = roles
    .filter((role) => roleCan(role, capability))
    .map((role) => role.label);

  return labels.length > 0 ? labels.join(' or ') : 'No role holds this yet';
}

export function seesFinancials(person: Person): boolean {
  return can(person, 'see_financials');
}

export function capabilitiesOf(person: Person): Capability[] {
  return CAPABILITIES.filter((capability) => can(person, capability));
}

export function isCapability(value: string): value is Capability {
  return (CAPABILITIES as readonly string[]).includes(value);
}

// Used when a workspace is created. Every label and capability can be edited
// afterwards; the keys only identify the role.
export const DEFAULT_ROLES: readonly (Role & { position: number })[] = [
  {
    key: 'sales',
    label: 'Sales lead',
    side: 'internal',
    capabilities: ['approve_commercial', 'approve_money', 'see_financials'],
    position: 1,
  },
  {
    key: 'solution',
    label: 'Solution engineer',
    side: 'internal',
    capabilities: ['see_financials'],
    position: 2,
  },
  {
    key: 'pm',
    label: 'Project manager',
    side: 'internal',
    capabilities: ['propose_change', 'see_financials'],
    position: 3,
  },
  {
    key: 'fde',
    label: 'Forward deployed engineer',
    side: 'internal',
    capabilities: ['see_financials'],
    position: 4,
  },
  {
    key: 'sde',
    label: 'Software engineer',
    side: 'internal',
    capabilities: [],
    position: 5,
  },
  {
    key: 'heizen_lead',
    label: 'Heizen lead',
    side: 'internal',
    capabilities: ['see_financials'],
    position: 6,
  },
  {
    key: 'client_sponsor',
    label: 'Client sponsor',
    side: 'client',
    capabilities: ['client_consent'],
    position: 7,
  },
  {
    key: 'client_reviewer',
    label: 'Client reviewer',
    side: 'client',
    capabilities: [],
    position: 8,
  },
];
