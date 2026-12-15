import { marginBp } from '@/modules/projects/domain/money.js';
import { whoCan, type Person } from '@/modules/projects/domain/person.js';
import {
  currentBaseline,
  projectTeam,
  type PersonRef,
  type ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import type { IsoDate } from '@/modules/projects/domain/working-calendar.js';

// An account is the client organisation behind one or more projects.
export interface AccountRecord {
  id: string;
  name: string;
  ownerId: string | null;
  createdAt: Date;
}

export interface WaitingItem {
  kind: 'decision' | 'milestone';
  title: string;
  projectId: string;
  projectName: string;
  changeId: string | null;
  who: string;
  since: Date | null;
  dueDate: IsoDate | null;
}

export interface Commercial {
  soldPaise: number;
  contractPaise: number;
  costPaise: number;
  marginBp: number | null;
  targetMarginBp: number | null;
  approvedChangePaise: number;
}

const DAY_MS = 86_400_000;

export function accountProjects(
  account: AccountRecord,
  projects: ProjectSnapshot[],
): ProjectSnapshot[] {
  return projects.filter((project) => project.clientId === account.id);
}

export function clientPeople(account: AccountRecord, people: Person[]) {
  return people.filter(
    (person) => person.side === 'client' && person.clientId === account.id,
  );
}

// What the client owes us right now: decisions waiting for client consent,
// and open milestones a client-side person owns (UAT, sign-offs).
export function waitingOnClient(
  projects: ProjectSnapshot[],
  clients: Person[],
): WaitingItem[] {
  const clientIds = new Set(clients.map((person) => person.id));
  const deciders = clients.filter((person) =>
    person.role.capabilities.includes('client_consent'));

  const decisions = projects.flatMap((project) =>
    project.changes
      .filter(
        (change) => change.state === 'in_approval' && !change.clientDecidedAt,
      )
      .map<WaitingItem>((change) => ({
        kind: 'decision',
        title: `${change.code} decision`,
        projectId: project.id,
        projectName: project.name,
        changeId: change.id,
        who:
          deciders.map((person) => person.name).join(', ') ||
          whoCan(project.roles, 'client_consent'),
        since: change.submittedAt,
        dueDate: null,
      })));
  const milestones = projects.flatMap((project) =>
    project.milestones
      .filter((item) => !item.done && clientIds.has(item.owner.id))
      .map<WaitingItem>((item) => ({
        kind: 'milestone',
        title: item.title,
        projectId: project.id,
        projectName: project.name,
        changeId: null,
        who: item.owner.name,
        since: null,
        dueDate: item.dueDate,
      })));

  return [
    ...decisions.sort(
      (a, b) => (a.since?.getTime() ?? 0) - (b.since?.getTime() ?? 0),
    ),
    ...milestones.sort((a, b) =>
      (a.dueDate ?? '').localeCompare(b.dueDate ?? '')),
  ];
}

// Average days from asking the client to their decision. Null until the
// client has decided something, so a new account never shows a fake number.
export function responseDays(projects: ProjectSnapshot[]): number | null {
  const waits = projects
    .flatMap((project) => project.changes)
    .flatMap((change) =>
      change.submittedAt && change.clientDecidedAt
        ? [
            (change.clientDecidedAt.getTime() - change.submittedAt.getTime()) /
              DAY_MS,
          ]
        : []);

  if (waits.length === 0) {
    return null;
  }

  return (
    Math.round(
      (waits.reduce((sum, days) => sum + days, 0) / waits.length) * 10,
    ) / 10
  );
}

export function upcomingMilestones(projects: ProjectSnapshot[], limit = 8) {
  return projects
    .flatMap((project) =>
      project.milestones
        .filter((item) => !item.done)
        .map((item) => ({
          ...item,
          projectId: project.id,
          projectName: project.name,
        })))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit);
}

// Sold is the first baseline of each project; current is the latest. The
// gap between them is the value of approved changes.
export function commercialOf(projects: ProjectSnapshot[]): Commercial {
  let soldPaise = 0;
  let contractPaise = 0;
  let costPaise = 0;
  let weightedTarget = 0;

  for (const project of projects) {
    const sold = project.baselines.reduce((first, item) =>
      item.version < first.version ? item : first);
    const current = currentBaseline(project);

    soldPaise += sold.contractPaise;
    contractPaise += current.contractPaise;
    costPaise += current.costPaise;
    weightedTarget += project.targetMarginBp * current.contractPaise;
  }

  return {
    soldPaise,
    contractPaise,
    costPaise,
    marginBp: marginBp(contractPaise, costPaise),
    targetMarginBp:
      contractPaise > 0 ? Math.round(weightedTarget / contractPaise) : null,
    approvedChangePaise: contractPaise - soldPaise,
  };
}

// Heizen people working on the account, busiest first.
export function deliveryPeople(
  projects: ProjectSnapshot[],
  people: Person[],
): { person: PersonRef; projects: number }[] {
  const internal = new Set(
    people
      .filter((person) => person.side === 'internal')
      .map((person) => person.id),
  );
  const counts = new Map<string, { person: PersonRef; projects: number }>();

  for (const project of projects) {
    for (const person of projectTeam(project)) {
      if (!internal.has(person.id)) {
        continue;
      }

      const entry = counts.get(person.id) ?? { person, projects: 0 };

      entry.projects += 1;
      counts.set(person.id, entry);
    }
  }

  return [...counts.values()].sort(
    (a, b) =>
      b.projects - a.projects || a.person.name.localeCompare(b.person.name),
  );
}
