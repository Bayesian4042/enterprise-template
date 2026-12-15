import { NotFoundException } from '@nestjs/common';
import { InMemoryProjectRepository } from '@test/modules/projects/in-memory-project.repository.js';
import { defaultRoles, role } from '@test/modules/projects/roles-fixture.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';
import type { ChangeDetail } from '@/modules/projects/ports/project.repository.port.js';
import { GetAccountUseCase } from '@/modules/projects/services/use-cases/get-account.use-case.js';
import { ListAccountsUseCase } from '@/modules/projects/services/use-cases/list-accounts.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

const LAKH = 10_000_000;
const user = (id: string) =>
  ({ id, email: `${id}@example.com`, name: id, role: 'user' }) as AuthUser;

function setup() {
  const project = {
    id: 'prj',
    workspaceId: 'ws',
    code: 'AMM',
    name: 'Article Master Management',
    stage: 'Execution',
    clientId: 'compass',
    clientName: 'Compass',
    roles: defaultRoles(),
    lead: {
      id: 'p-karl',
      name: 'Karl Marx',
      role: 'pm',
      roleLabel: 'Project manager',
    },
    targetMarginBp: 3_000,
    packages: [],
    milestones: [],
    gates: [],
    changes: [],
    baselines: [
      {
        version: 1,
        hours: 1_200,
        costPaise: 21 * LAKH,
        contractPaise: 30 * LAKH,
        finishDate: '2027-03-12',
        reason: '',
        createdAt: new Date(),
      },
    ],
  } as unknown as ProjectSnapshot;
  const repo = new InMemoryProjectRepository(project, {} as ChangeDetail);

  repo.members.set('karl', {
    id: 'p-karl',
    name: 'Karl Marx',
    role: role('pm'),
    side: 'internal',
  });
  repo.members.set('max', {
    id: 'p-max',
    name: 'Max Fischer',
    role: role('client_sponsor'),
    side: 'client',
    clientId: 'compass',
  });
  repo.members.set('olga', {
    id: 'p-olga',
    name: 'Olga Berg',
    role: role('client_sponsor'),
    side: 'client',
    clientId: 'nordwind',
  });

  return {
    list: new ListAccountsUseCase(repo),
    get: new GetAccountUseCase(repo),
  };
}

describe('accounts', () => {
  it('gives internal people the commercial rollup', async () => {
    const account = await setup().get.execute(user('karl'), 'compass');

    expect(account).toMatchObject({
      name: 'Compass',
      activeProjects: 1,
      clientView: false,
      commercial: { contractPaise: 30 * LAKH, marginBp: 3_000 },
    });
  });

  it('shows a client their own account without finances', async () => {
    const { list, get } = setup();
    const accounts = await list.execute(user('max'));
    const account = await get.execute(user('max'), 'compass');

    expect(accounts.map((item) => item.name)).toEqual(['Compass']);
    expect(account).toMatchObject({
      clientView: true,
      marginBp: null,
      commercial: null,
    });
    expect(account.projects[0]?.marginBp).toBeNull();
  });

  it("never opens another client's account", async () => {
    const { list, get } = setup();

    expect(await list.execute(user('olga'))).toEqual([]);
    await expect(get.execute(user('olga'), 'compass')).rejects.toThrow(
      NotFoundException,
    );
  });
});
