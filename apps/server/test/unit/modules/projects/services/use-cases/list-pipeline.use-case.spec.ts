import { InMemoryProjectRepository } from '@test/modules/projects/in-memory-project.repository.js';
import { role } from '@test/modules/projects/roles-fixture.js';
import type { ProjectSnapshot } from '@/modules/projects/domain/project.js';
import { SamplePreSalesAdapter } from '@/modules/projects/infrastructure/sample-pre-sales.adapter.js';
import type { ChangeDetail } from '@/modules/projects/ports/project.repository.port.js';
import { ListPipelineUseCase } from '@/modules/projects/services/use-cases/list-pipeline.use-case.js';
import type { AuthUser } from '@/shared/auth/auth-user.js';

const user = (id: string) =>
  ({ id, email: `${id}@example.com`, name: id, role: 'user' }) as AuthUser;

function setup() {
  const project = {
    id: 'prj',
    workspaceId: 'ws',
    targetMarginBp: 3_000,
  } as ProjectSnapshot;
  const repo = new InMemoryProjectRepository(project, {} as ChangeDetail);

  repo.members.set('karl', {
    id: 'p-karl',
    name: 'Karl Marx',
    role: role('pm'),
    side: 'internal',
  });
  repo.members.set('felix', {
    id: 'p-felix',
    name: 'Felix Braun',
    role: role('sde'),
    side: 'internal',
  });
  repo.members.set('max', {
    id: 'p-max',
    name: 'Max Fischer',
    role: role('client_sponsor'),
    side: 'client',
  });

  return new ListPipelineUseCase(repo, new SamplePreSalesAdapter());
}

describe('pipeline', () => {
  it('shows internal people the deals coming toward delivery', async () => {
    const deals = await setup().execute(user('karl'));

    expect(deals.map((deal) => deal.stagePosition.label)).toEqual([
      'Contracting',
      'Pre-sales',
    ]);
    expect(deals[0]).toMatchObject({ marginBp: 3_000, targetMarginBp: 3_000 });
  });

  it('hides price and margin from people without financial access', async () => {
    const deals = await setup().execute(user('felix'));

    expect(deals[0]).toMatchObject({ pricePaise: null, marginBp: null });
  });

  it('never shows the pipeline to client viewers', async () => {
    expect(await setup().execute(user('max'))).toEqual([]);
  });
});
