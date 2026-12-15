export type Capability =

    | 'propose_change'
    | 'approve_commercial'
    | 'approve_money'
    | 'client_consent'
    | 'see_financials';

export type Health = 'blocked' | 'at_risk' | 'on_track' | 'no_update';

export type OptionKey = 'absorb' | 'fund' | 'swap';

export type ChangeState =
  'open' | 'proposed' | 'in_approval' | 'approved' | 'rejected';

export interface PersonRef {
  id: string;
  name: string;
  role: string;
  roleLabel: string;
}

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  owner: PersonRef;
  evidence: string;
  done: boolean;
}

export interface NextStep {
  kind: 'decision' | 'milestone' | 'none';
  label: string;
  dueDate: string | null;
  headline: string;
  consequence: string;
  changeId: string | null;
  milestone: Milestone | null;
}

export interface ProjectSummary {
  id: string;
  code: string;
  name: string;
  accountId: string;
  clientName: string;
  stage: string;
  stagePosition: StagePosition;
  lead: PersonRef;
  team: PersonRef[];
  mine: boolean;
  marginBp: number | null;
  targetMarginBp: number | null;
  finishDate: string;
  baselineVersion: number;
  progressPercent: number;
  openChanges: number;
  health: Health;
  healthReason: string;
  next: NextStep;
}

export interface Outcome {
  hours: number;
  costPaise: number | null;
  contractPaise: number;
  profitPaise: number | null;
  marginBp: number | null;
  finishDate: string;
}

export interface Gate {
  id: string;
  name: string;
  unit: string;
  total: number;
  passed: number;
  sourceVersion: string;
  syncedAt: string;
  owner: PersonRef;
  exceptions: { label: string; count: number; owner: PersonRef }[];
}

export interface WorkPackage {
  id: string;
  code: string;
  title: string;
  deliverable: string;
  hours: number;
  hoursSpent: number;
  status: 'not_started' | 'in_progress' | 'done';
  optional: boolean;
  phase: number;
  owner: PersonRef | null;
}

export interface Project extends ProjectSummary {
  viewer: {
    name: string;
    role: string;
    roleLabel: string;
    side: 'internal' | 'client';
    capabilities: Capability[];
  };
  baseline: Outcome & { version: number; reason: string; createdAt: string };
  gates: Gate[];
  milestones: Milestone[];
  workPackages: WorkPackage[];
  changes: { id: string; code: string; title: string; state: ChangeState }[];
}

export interface Scenario {
  key: OptionKey;
  title: string;
  summary: string;
  outcome: Outcome;
  feasible: boolean;
  blockers: string[];
  conditions: string[];
  deferredPackages: string[];
  extraWorkingDays: number;
  approvers: string[];
}

export interface Change {
  id: string;
  code: string;
  title: string;
  request: string;
  rationale: string;
  source: string;
  requester: PersonRef;
  estimator: PersonRef;
  extraHours: number;
  scopeClause: string;
  classification: string;
  createdAt: string;
  state: ChangeState;
  proposedOption: OptionKey | null;
  proposalVersion: number;
  stale: boolean;
  comparison: {
    original: Outcome;
    scenarios: Scenario[];
    recommended: OptionKey | null;
    headline: string;
    consequence: string;
    assumptions: string[];
    internalAssumptions: string[];
  };
  approvals: {
    step: 'internal' | 'client';
    label: string;
    personName: string | null;
    decision: 'approve' | 'reject' | 'pending';
    reason: string | null;
    decidedAt: string | null;
  }[];
  events: {
    personName: string;
    action: string;
    detail: string;
    proposalVersion: number;
    createdAt: string;
  }[];
  viewer: {
    role: string;
    roleLabel: string;
    canPropose: boolean;
    canDecide: boolean;
  };
  project: {
    id: string;
    code: string;
    name: string;
    accountId: string;
    clientName: string;
    lead: PersonRef;
    stage: string;
    baselineVersion: number;
  };
}

export interface StagePosition {
  key: string;
  label: string;
  index: number;
  total: number;
}

// A pre-sales deal mirrored from the sales platform. Read-only here.
export interface Deal {
  id: string;
  name: string;
  clientName: string;
  stagePosition: StagePosition;
  expectedSignDate: string;
  estimateHours: number;
  pricePaise: number | null;
  marginBp: number | null;
  targetMarginBp: number | null;
  solutionLead: string;
  note: string;
  source: string;
  syncedAt: string;
}
