import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  compassPackages,
  LAKH_PAISE,
} from '@test/modules/projects/compass-fixture.js';
import { InMemoryProjectRepository } from '@test/modules/projects/in-memory-project.repository.js';
import { defaultRoles, role } from '@test/modules/projects/roles-fixture.js';
import { ChangeRequest } from '@/modules/projects/domain/change-request.entity.js';
import type { Person } from '@/modules/projects/domain/person.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';
import type { ChangeDetail } from '@/modules/projects/ports/project.repository.port.js';
import { DecideChangeUseCase } from '@/modules/projects/services/use-cases/decide-change.use-case.js';
import { GetChangeUseCase } from '@/modules/projects/services/use-cases/get-change.use-case.js';
import { ListProjectsUseCase } from '@/modules/projects/services/use-cases/list-projects.use-case.js';
import { ProjectAccess } from '@/modules/projects/services/use-cases/project-access.js';
import { ProposeOptionUseCase } from '@/modules/projects/services/use-cases/propose-option.use-case.js';
import { SubmitChangeUseCase } from '@/modules/projects/services/use-cases/submit-change.use-case.js';
import type { AuditService } from '@/shared/audit/services/audit.service.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

const people: Record<string, Person> = {
  karl: { id: 'p-karl', name: 'Karl Marx', role: role('pm'), side: 'internal' },
  jonas: {
    id: 'p-jonas',
    name: 'Jonas Keller',
    role: role('sales'),
    side: 'internal',
  },
  max: {
    id: 'p-max',
    name: 'Max Fischer',
    role: role('client_sponsor'),
    side: 'client',
    clientId: 'client-compass',
  },
  felix: {
    id: 'p-felix',
    name: 'Felix Braun',
    role: role('sde'),
    side: 'internal',
  },
};

const user = (key: string): AuthUser => ({
  id: `u-${key}`,
  email: `${key}@example.com`,
  name: key,
  role: 'user',
});

const ids = { projectId: 'prj', changeId: 'cr' };

function setup() {
  const lead = {
    id: 'p-karl',
    name: 'Karl Marx',
    role: 'pm',
    roleLabel: 'Project manager',
  };
  const project: ProjectSnapshot = {
    id: 'prj',
    workspaceId: 'ws',
    code: 'AMM',
    name: 'Article Master Management',
    stage: 'Execution',
    clientId: 'client-compass',
    clientName: 'Compass',
    roles: defaultRoles(),
    lead,
    startDate: '2027-01-04',
    hoursPerWeek: 120,
    costRatePaise: 175_000,
    targetMarginBp: 3_000,
    baselines: [
      {
        version: 1,
        hours: 1_200,
        costPaise: 21 * LAKH_PAISE,
        contractPaise: 30 * LAKH_PAISE,
        finishDate: '2027-03-12',
        reason: 'Signed SOW',
        createdAt: new Date(),
      },
    ],
    packages: compassPackages.map((item) => ({
      ...item,
      id: item.code,
      deliverable: '',
      owner: null,
    })),
    milestones: [],
    gates: [],
    changes: [
      {
        id: 'cr',
        code: 'CR-014',
        title: 'Second approver',
        state: 'open',
        extraHours: 240,
        baselineVersion: null,
        frozen: null,
        submittedAt: null,
        clientDecidedAt: null,
      },
    ],
  };
  const detail: ChangeDetail = {
    change: new ChangeRequest('cr', 'prj', 'open', null, 0, null),
    code: 'CR-014',
    title: 'Second approver',
    request: '',
    rationale: '',
    source: 'Client request',
    requester: lead,
    estimator: lead,
    extraHours: 240,
    scopeClause: '',
    classification: 'must_have',
    createdAt: new Date(),
    frozen: null,
    approvals: [],
    events: [],
  };
  const repo = new InMemoryProjectRepository(project, detail);

  for (const [key, person] of Object.entries(people)) {
    repo.members.set(`u-${key}`, person);
  }

  const access = new ProjectAccess(repo);
  const audit = { record: vi.fn() } as unknown as AuditService;

  return {
    repo,
    propose: new ProposeOptionUseCase(access, repo, audit),
    submit: new SubmitChangeUseCase(access, repo, audit),
    decide: new DecideChangeUseCase(access, repo, audit),
    get: new GetChangeUseCase(access),
    list: new ListProjectsUseCase(repo),
  };
}

describe('change decision workflow', () => {
  it('applies an approved swap once and keeps the sold baseline', async () => {
    const { repo, propose, submit, decide } = setup();

    await propose.execute(user('karl'), ids, {
      option: 'swap',
      expectedVersion: 0,
    });
    const asked = await submit.execute(user('karl'), ids, 1);

    expect(asked.approvals.map(({ step, label }) => ({ step, label }))).toEqual(
      [
        { step: 'internal', label: 'Sales lead' },
        { step: 'client', label: 'Client sponsor' },
      ],
    );

    await decide.execute(user('jonas'), ids, {
      verdict: 'approve',
      expectedVersion: 1,
    });
    expect(repo.project.baselines).toHaveLength(1);

    const done = await decide.execute(user('max'), ids, {
      verdict: 'approve',
      expectedVersion: 1,
    });

    expect(done.state).toBe('approved');
    expect(repo.project.baselines.at(-1)).toMatchObject({
      version: 2,
      hours: 1_200,
      costPaise: 21 * LAKH_PAISE,
      contractPaise: 30 * LAKH_PAISE,
      finishDate: '2027-03-12',
    });
    expect(
      repo.project.packages.find((item) => item.code === 'WP-09')?.phase,
    ).toBe(2);

    await expect(
      decide.execute(user('max'), ids, {
        verdict: 'approve',
        expectedVersion: 1,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
    expect(repo.project.baselines).toHaveLength(2);
  });

  it('saving a proposal is not consent', async () => {
    const { repo, propose } = setup();

    const proposed = await propose.execute(user('karl'), ids, {
      option: 'fund',
      expectedVersion: 0,
    });

    expect(proposed.state).toBe('proposed');
    expect(
      proposed.approvals.every((item) => item.decision === 'pending'),
    ).toBe(true);
    expect(repo.project.baselines).toHaveLength(1);
  });

  it('a new proposal makes earlier approvals stale', async () => {
    const { propose, submit, decide } = setup();

    await propose.execute(user('karl'), ids, {
      option: 'fund',
      expectedVersion: 0,
    });
    await submit.execute(user('karl'), ids, 1);
    await decide.execute(user('jonas'), ids, {
      verdict: 'approve',
      expectedVersion: 1,
    });
    await propose.execute(user('karl'), ids, {
      option: 'swap',
      expectedVersion: 1,
    });

    await expect(
      decide.execute(user('max'), ids, {
        verdict: 'approve',
        expectedVersion: 1,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('needs a reason to reject, and keeps the baseline', async () => {
    const { repo, propose, submit, decide } = setup();

    await propose.execute(user('karl'), ids, {
      option: 'swap',
      expectedVersion: 0,
    });
    await submit.execute(user('karl'), ids, 1);

    await expect(
      decide.execute(user('max'), ids, {
        verdict: 'reject',
        expectedVersion: 1,
      }),
    ).rejects.toThrow(UnprocessableEntityException);

    const rejected = await decide.execute(user('max'), ids, {
      verdict: 'reject',
      reason: 'Analytics is needed for the board',
      expectedVersion: 1,
    });

    expect(rejected.state).toBe('rejected');
    expect(repo.project.baselines).toHaveLength(1);
  });

  it('only listed approvers decide, and only the PM proposes', async () => {
    const { propose, submit, decide } = setup();

    await expect(
      propose.execute(user('felix'), ids, {
        option: 'swap',
        expectedVersion: 0,
      }),
    ).rejects.toThrow(ForbiddenException);

    await propose.execute(user('karl'), ids, {
      option: 'swap',
      expectedVersion: 0,
    });
    await submit.execute(user('karl'), ids, 1);

    await expect(
      decide.execute(user('felix'), ids, {
        verdict: 'approve',
        expectedVersion: 1,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it("never shows a client another client's project", async () => {
    const { repo, get, list } = setup();

    repo.members.set('u-olga', {
      id: 'p-olga',
      name: 'Olga Berg',
      role: role('client_sponsor'),
      side: 'client',
      clientId: 'client-nordwind',
    });

    await expect(get.execute(user('olga'), 'prj', 'cr')).rejects.toThrow(
      NotFoundException,
    );
    expect(await list.execute(user('olga'))).toEqual([]);
    expect(await list.execute(user('max'))).toHaveLength(1);
  });

  it('hides the project from people outside the workspace', async () => {
    const { get } = setup();

    await expect(get.execute(user('stranger'), 'prj', 'cr')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('never shows internal cost or margin to the client', async () => {
    const { get } = setup();

    const view = await get.execute(user('max'), 'prj', 'cr');
    const text = JSON.stringify(view);

    expect(view.comparison.original.costPaise).toBeNull();
    expect(
      view.comparison.scenarios.every((item) => item.outcome.marginBp === null),
    ).toBe(true);
    expect(view.comparison.internalAssumptions).toEqual([]);
    expect(text).not.toMatch(/margin(?!Bp)|₹1,750/i);
  });
});

describe('configurable roles', () => {
  it('renaming a role keeps its permissions and the recorded history', async () => {
    const { repo, propose, submit, decide, get } = setup();

    await propose.execute(user('karl'), ids, {
      option: 'swap',
      expectedVersion: 0,
    });
    await submit.execute(user('karl'), ids, 1);
    await decide.execute(user('jonas'), ids, {
      verdict: 'approve',
      expectedVersion: 1,
    });

    const renamed = { ...role('sales'), label: 'Commercial lead' };

    repo.project = {
      ...repo.project,
      roles: repo.project.roles.map((item) =>
        item.key === 'sales' ? renamed : item),
    };
    repo.members.set('u-jonas', { ...people['jonas']!, role: renamed });

    const view = await get.execute(user('karl'), 'prj', 'cr');

    expect(view.approvals[0]).toMatchObject({
      step: 'internal',
      label: 'Sales lead',
      decision: 'approve',
    });
  });

  it('routes money-moving approval to whoever holds approve_money', async () => {
    const { repo, propose, submit, decide } = setup();
    const sales = {
      ...role('sales'),
      capabilities: role('sales').capabilities.filter(
        (item) => item !== 'approve_money',
      ),
    };
    const lead = {
      ...role('heizen_lead'),
      capabilities: [
        ...role('heizen_lead').capabilities,
        'approve_money' as const,
      ],
    };

    repo.project = {
      ...repo.project,
      roles: repo.project.roles.map((item) =>
        item.key === 'sales'
          ? sales
          : item.key === 'heizen_lead'
            ? lead
            : item),
    };
    repo.members.set('u-jonas', { ...people['jonas']!, role: sales });
    repo.members.set('u-eva', {
      id: 'p-eva',
      name: 'Eva Schneider',
      role: lead,
      side: 'internal',
    });

    await propose.execute(user('karl'), ids, {
      option: 'fund',
      expectedVersion: 0,
    });
    const asked = await submit.execute(user('karl'), ids, 1);

    expect(asked.approvals[0]?.label).toBe('Heizen lead');
    await expect(
      decide.execute(user('jonas'), ids, {
        verdict: 'approve',
        expectedVersion: 1,
      }),
    ).rejects.toThrow(UnprocessableEntityException);

    const approved = await decide.execute(user('eva'), ids, {
      verdict: 'approve',
      expectedVersion: 1,
    });

    expect(approved.approvals[0]?.decision).toBe('approve');
  });

  it('a client role given internal capabilities still sees no finances', async () => {
    const { repo, get } = setup();
    const misconfigured = {
      ...role('client_sponsor'),
      capabilities: [
        'client_consent' as const,
        'see_financials' as const,
        'approve_money' as const,
      ],
    };

    repo.members.set('u-max', { ...people['max']!, role: misconfigured });

    const view = await get.execute(user('max'), 'prj', 'cr');

    expect(view.comparison.original.costPaise).toBeNull();
    expect(view.comparison.internalAssumptions).toEqual([]);
  });
});
