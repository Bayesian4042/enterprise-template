import { role } from '@test/modules/projects/roles-fixture.js';
import {
  commercialOf,
  deliveryPeople,
  responseDays,
  waitingOnClient,
} from '@/modules/projects/domain/account.js';
import type { Person } from '@/modules/projects/domain/person.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';

const LAKH = 10_000_000;
const ref = (person: Person) => ({
  id: person.id,
  name: person.name,
  role: person.role.key,
  roleLabel: person.role.label,
});

const karl: Person = {
  id: 'karl',
  name: 'Karl Marx',
  role: role('pm'),
  side: 'internal',
};
const anna: Person = {
  id: 'anna',
  name: 'Anna Weber',
  role: role('fde'),
  side: 'internal',
};
const max: Person = {
  id: 'max',
  name: 'Max Fischer',
  role: role('client_sponsor'),
  side: 'client',
  clientId: 'compass',
};

function project(overrides: Partial<ProjectSnapshot>): ProjectSnapshot {
  return {
    id: 'p',
    name: 'Project',
    clientId: 'compass',
    roles: [],
    lead: ref(karl),
    targetMarginBp: 3_000,
    packages: [],
    milestones: [],
    gates: [],
    changes: [],
    baselines: [
      {
        version: 1,
        hours: 0,
        costPaise: 21 * LAKH,
        contractPaise: 30 * LAKH,
        finishDate: '2027-03-12',
        reason: '',
        createdAt: new Date(),
      },
    ],
    ...overrides,
  } as ProjectSnapshot;
}

const change = {
  code: 'CR-014',
  title: '',
  extraHours: 0,
  baselineVersion: 1,
  frozen: null,
};

describe('account rollups', () => {
  it('lists client decisions and client-owned milestones as waiting', () => {
    const projects = [
      project({
        id: 'amm',
        name: 'Article Master',
        changes: [
          {
            ...change,
            id: 'cr',
            state: 'in_approval',
            submittedAt: new Date('2027-01-10'),
            clientDecidedAt: null,
          },
          {
            ...change,
            id: 'done',
            state: 'in_approval',
            submittedAt: new Date('2027-01-10'),
            clientDecidedAt: new Date('2027-01-12'),
          },
        ],
        milestones: [
          {
            id: 'uat',
            title: 'UAT sign-off',
            dueDate: '2027-02-01',
            owner: ref(max),
            evidence: '',
            done: false,
          },
          {
            id: 'build',
            title: 'Build',
            dueDate: '2027-01-20',
            owner: ref(anna),
            evidence: '',
            done: false,
          },
        ],
      }),
    ];

    expect(
      waitingOnClient(projects, [max]).map(({ kind, title, who }) => ({
        kind,
        title,
        who,
      })),
    ).toEqual([
      { kind: 'decision', title: 'CR-014 decision', who: 'Max Fischer' },
      { kind: 'milestone', title: 'UAT sign-off', who: 'Max Fischer' },
    ]);
  });

  it('averages client response time, and stays empty without decisions', () => {
    const decided = project({
      changes: [
        {
          ...change,
          id: 'a',
          state: 'approved',
          submittedAt: new Date('2027-01-10T00:00:00Z'),
          clientDecidedAt: new Date('2027-01-13T00:00:00Z'),
        },
        {
          ...change,
          id: 'b',
          state: 'approved',
          submittedAt: new Date('2027-01-10T00:00:00Z'),
          clientDecidedAt: new Date('2027-01-11T00:00:00Z'),
        },
      ],
    });

    expect(responseDays([decided])).toBe(2);
    expect(responseDays([project({})])).toBeNull();
  });

  it('separates sold value from approved changes and weights margin by contract', () => {
    const grown = project({
      baselines: [
        ...project({}).baselines,
        {
          version: 2,
          hours: 0,
          costPaise: 25.2 * LAKH,
          contractPaise: 36 * LAKH,
          finishDate: '2027-03-26',
          reason: '',
          createdAt: new Date(),
        },
      ],
    });

    expect(commercialOf([grown, project({})])).toMatchObject({
      soldPaise: 60 * LAKH,
      contractPaise: 66 * LAKH,
      approvedChangePaise: 6 * LAKH,
      marginBp: 3_000,
      targetMarginBp: 3_000,
    });
  });

  it('counts Heizen people across projects, never client people', () => {
    const owned = (id: string) =>
      project({
        id,
        milestones: [
          {
            id: `${id}-m`,
            title: '',
            dueDate: '2027-01-01',
            owner: ref(anna),
            evidence: '',
            done: false,
          },
          {
            id: `${id}-c`,
            title: '',
            dueDate: '2027-01-01',
            owner: ref(max),
            evidence: '',
            done: false,
          },
        ],
      });

    expect(
      deliveryPeople([owned('a'), owned('b')], [karl, anna, max]).map((
        entry,
      ) => [entry.person.name, entry.projects]),
    ).toEqual([
      ['Anna Weber', 2],
      ['Karl Marx', 2],
    ]);
  });
});
