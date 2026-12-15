import { role } from '@test/modules/projects/roles-fixture.js';
import type { Person } from '@/modules/projects/domain/person.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';
import { teamOf, type Member } from '@/modules/projects/domain/team.js';

const joinedAt = new Date('2026-01-05');
const member = (person: Person): Member => ({ ...person, joinedAt });

const karl = member({
  id: 'p-karl',
  name: 'Karl Marx',
  role: role('pm'),
  side: 'internal',
});
const anna = member({
  id: 'p-anna',
  name: 'Anna Weber',
  role: role('fde'),
  side: 'internal',
});
const clara = member({
  id: 'p-clara',
  name: 'Clara Finch',
  role: role('solution'),
  side: 'internal',
});
const max = member({
  id: 'p-max',
  name: 'Max Fischer',
  role: role('client_sponsor'),
  side: 'client',
});

const ref = (person: Person) => ({
  id: person.id,
  name: person.name,
  role: person.role.key,
  roleLabel: person.role.label,
});

const project = {
  id: 'prj',
  name: 'Article Master Management',
  lead: ref(karl),
  packages: [],
  milestones: [
    {
      id: 'm2',
      title: 'UAT sign-off',
      dueDate: '2027-03-01',
      owner: ref(anna),
      evidence: '',
      done: false,
    },
    {
      id: 'm1',
      title: 'Data model',
      dueDate: '2027-02-01',
      owner: ref(anna),
      evidence: '',
      done: false,
    },
    {
      id: 'm0',
      title: 'Kick-off',
      dueDate: '2027-01-04',
      owner: ref(max),
      evidence: '',
      done: true,
    },
  ],
  gates: [
    {
      id: 'g',
      name: 'Acceptance tests',
      unit: 'tests',
      total: 10,
      passed: 8,
      sourceVersion: '',
      syncedAt: joinedAt,
      owner: ref(karl),
      exceptions: [{ label: 'Flaky import', count: 2, owner: ref(anna) }],
    },
  ],
} as unknown as ProjectSnapshot;

const people = [karl, anna, clara, max];

describe('teamOf', () => {
  it('lists every workspace person for internal viewers, by name', () => {
    const rows = teamOf({
      id: 'ws',
      accounts: [],
      viewer: karl,
      people,
      projects: [project],
    });

    expect(rows.map((row) => row.person.name)).toEqual([
      'Anna Weber',
      'Clara Finch',
      'Karl Marx',
      'Max Fischer',
    ]);
    expect(rows.find((row) => row.you)?.person).toBe(karl);
  });

  it('counts what each person carries and when it is next due', () => {
    const rows = teamOf({
      id: 'ws',
      accounts: [],
      viewer: karl,
      people,
      projects: [project],
    });
    const byId = new Map(rows.map((row) => [row.person.id, row]));

    expect(byId.get('p-anna')).toMatchObject({
      openItems: 3,
      nextDue: '2027-02-01',
      projects: [{ id: 'prj', leads: false }],
    });
    expect(byId.get('p-karl')?.projects).toEqual([
      { id: 'prj', name: 'Article Master Management', leads: true },
    ]);
    expect(byId.get('p-clara')).toMatchObject({ openItems: 0, projects: [] });
  });

  it('shows client viewers only the people on their projects', () => {
    const rows = teamOf({
      id: 'ws',
      accounts: [],
      viewer: max,
      people,
      projects: [project],
    });

    expect(rows.map((row) => row.person.id)).toEqual([
      'p-anna',
      'p-karl',
      'p-max',
    ]);
  });
});
