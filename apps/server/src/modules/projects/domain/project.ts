import type { ChangeState } from '@/modules/projects/domain/change-request.entity.js';
import type { Person, Role } from '@/modules/projects/domain/person.js';
import {
  compareOptions,
  type CandidatePackage,
  type Comparison,
  type Plan,
} from '@/modules/projects/domain/scenarios.js';
import type { IsoDate } from '@/modules/projects/domain/working-calendar.js';

export interface PersonRef {
  id: string;
  name: string;
  role: string;
  roleLabel: string;
}

export interface BaselineRecord extends Plan {
  version: number;
  reason: string;
  createdAt: Date;
}

export interface WorkPackageRecord extends CandidatePackage {
  id: string;
  deliverable: string;
  owner: PersonRef | null;
}

export interface MilestoneRecord {
  id: string;
  title: string;
  dueDate: IsoDate;
  owner: PersonRef;
  evidence: string;
  done: boolean;
}

export interface GateRecord {
  id: string;
  name: string;
  unit: string;
  total: number;
  passed: number;
  sourceVersion: string;
  syncedAt: Date;
  owner: PersonRef;
  exceptions: { label: string; count: number; owner: PersonRef }[];
}

export interface ChangeSummary {
  id: string;
  code: string;
  title: string;
  state: ChangeState;
  extraHours: number;
  baselineVersion: number | null;
  frozen: Comparison | null;
  // When the current proposal went to approval, and when the client decided it.
  submittedAt: Date | null;
  clientDecidedAt: Date | null;
}

export interface ProjectSnapshot {
  id: string;
  workspaceId: string;
  code: string;
  name: string;
  stage: string;
  clientId: string;
  clientName: string;
  roles: Role[];
  lead: PersonRef;
  startDate: IsoDate;
  hoursPerWeek: number;
  costRatePaise: number;
  targetMarginBp: number;
  baselines: BaselineRecord[];
  packages: WorkPackageRecord[];
  milestones: MilestoneRecord[];
  gates: GateRecord[];
  changes: ChangeSummary[];
}

export type Health = 'blocked' | 'at_risk' | 'on_track' | 'no_update';

export type NextStep =

    | {
        kind: 'decision';
        changeId: string;
        headline: string;
        consequence: string;
      }
    | { kind: 'milestone'; milestone: MilestoneRecord }
    | { kind: 'none' };

export function currentBaseline(project: ProjectSnapshot): BaselineRecord {
  const latest = project.baselines.reduce<BaselineRecord | undefined>(
    (best, item) => (!best || item.version > best.version ? item : best),
    undefined,
  );

  if (!latest) {
    throw new Error(`Project ${project.id} has no baseline`);
  }

  return latest;
}

export function openGates(project: ProjectSnapshot) {
  return project.gates.map((gate) => ({
    name: gate.name,
    open: gate.total - gate.passed,
  }));
}

export function liveComparison(
  project: ProjectSnapshot,
  extraHours: number,
): Comparison {
  return compareOptions({
    clientName: project.clientName,
    baseline: currentBaseline(project),
    extraHours,
    costRatePaise: project.costRatePaise,
    hoursPerWeek: project.hoursPerWeek,
    targetMarginBp: project.targetMarginBp,
    packages: project.packages,
    openGates: openGates(project),
  });
}

export function comparisonFor(
  project: ProjectSnapshot,
  change: Pick<ChangeSummary, 'extraHours' | 'frozen'>,
): Comparison {
  return change.frozen ?? liveComparison(project, change.extraHours);
}

export function openChange(
  project: ProjectSnapshot,
): ChangeSummary | undefined {
  return project.changes.find(
    (change) => change.state !== 'approved' && change.state !== 'rejected',
  );
}

export function nextStep(project: ProjectSnapshot): NextStep {
  const change = openChange(project);

  if (change) {
    const comparison = comparisonFor(project, change);

    return {
      kind: 'decision',
      changeId: change.id,
      headline: comparison.headline,
      consequence: comparison.consequence,
    };
  }

  const milestone = [...project.milestones]
    .filter((item) => !item.done)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  return milestone ? { kind: 'milestone', milestone } : { kind: 'none' };
}

export function healthOf(project: ProjectSnapshot): {
  health: Health;
  reason: string;
} {
  const blocking = project.gates.find((gate) => gate.total > gate.passed);

  if (blocking) {
    const open = blocking.total - blocking.passed;

    return {
      health: 'blocked',
      reason: `${open} ${blocking.unit} block full release`,
    };
  }

  if (openChange(project)) {
    return { health: 'at_risk', reason: 'A change needs a decision' };
  }

  if (project.gates.length === 0 && project.milestones.length === 0) {
    return { health: 'no_update', reason: 'No evidence recorded yet' };
  }

  return { health: 'on_track', reason: 'Gates and milestones are on plan' };
}

export function progressPercent(project: ProjectSnapshot): number {
  const planned = project.packages
    .filter((item) => item.phase === 1)
    .reduce((sum, item) => sum + item.hours, 0);
  const spent = project.packages
    .filter((item) => item.phase === 1)
    .reduce((sum, item) => sum + Math.min(item.hoursSpent, item.hours), 0);

  return planned === 0 ? 0 : Math.round((spent / planned) * 100);
}

// Everyone carrying something on the project, lead first.
export function projectTeam(project: ProjectSnapshot): PersonRef[] {
  const owners = [
    project.lead,
    ...project.packages.flatMap((item) => (item.owner ? [item.owner] : [])),
    ...project.milestones.map((item) => item.owner),
    ...project.gates.flatMap((gate) => [
      gate.owner,
      ...gate.exceptions.map((item) => item.owner),
    ]),
  ];
  const seen = new Set<string>();

  return owners.filter((person) => {
    if (!person.id || seen.has(person.id)) {
      return false;
    }

    seen.add(person.id);

    return true;
  });
}

export function involves(project: ProjectSnapshot, personId: string): boolean {
  return projectTeam(project).some((person) => person.id === personId);
}

// Internal people see every project in their workspace. Client-side people
// see only their own client's projects, never another client's work.
export function canSee(person: Person, project: ProjectSnapshot): boolean {
  return (
    person.side === 'internal' ||
    (!!person.clientId && person.clientId === project.clientId)
  );
}

export function needsAttention(project: ProjectSnapshot): boolean {
  const { health } = healthOf(project);

  return health === 'blocked' || health === 'at_risk' || !!openChange(project);
}
