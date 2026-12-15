import type { AccountRecord } from '@/modules/projects/domain/account.js';
import type { Person } from '@/modules/projects/domain/person.js';
import {
  involves,
  type ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import type { IsoDate } from '@/modules/projects/domain/working-calendar.js';

export interface Member extends Person {
  joinedAt: Date;
}

export interface Workspace {
  id: string;
  viewer: Person;
  people: Member[];
  projects: ProjectSnapshot[];
  accounts: AccountRecord[];
}

export interface TeamRow {
  person: Member;
  you: boolean;
  projects: { id: string; name: string; leads: boolean }[];
  openItems: number;
  nextDue: IsoDate | null;
}

// Who carries what across the projects a viewer can see. Client-side viewers
// only meet the people who work on their projects, never the wider workspace.
export function teamOf({ viewer, people, projects }: Workspace): TeamRow[] {
  const rows = people.map((person) => rowFor(person, viewer, projects));
  const visible =
    viewer.side === 'internal'
      ? rows
      : rows.filter((row) => row.you || row.projects.length > 0);

  return visible.sort((a, b) => a.person.name.localeCompare(b.person.name));
}

function rowFor(
  person: Member,
  viewer: Person,
  projects: ProjectSnapshot[],
): TeamRow {
  const owns = (id: string | undefined) => id === person.id;
  const involved = projects.filter((project) => involves(project, person.id));
  const openMilestones = projects
    .flatMap((project) => project.milestones)
    .filter((item) => owns(item.owner.id) && !item.done);
  const openExceptions = projects
    .flatMap((project) => project.gates)
    .flatMap((gate) => gate.exceptions)
    .filter((item) => owns(item.owner.id) && item.count > 0);
  const nextDue = openMilestones.map((item) => item.dueDate).sort()[0] ?? null;

  return {
    person,
    you: person.id === viewer.id,
    projects: involved.map((project) => ({
      id: project.id,
      name: project.name,
      leads: owns(project.lead.id),
    })),
    openItems: openMilestones.length + openExceptions.length,
    nextDue,
  };
}
