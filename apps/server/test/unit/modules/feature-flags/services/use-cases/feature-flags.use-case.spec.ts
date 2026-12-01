import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { flagCatalog } from '@repo/flags';
import type { AppConfig } from '@/shared/config/configuration.js';
import { FeatureFlagRepository } from '@/modules/feature-flags/infrastructure/feature-flag.repository.js';
import { EvaluateFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/evaluate-feature-flag.use-case.js';
import { ListFeatureFlagsUseCase } from '@/modules/feature-flags/services/use-cases/list-feature-flags.use-case.js';
import { SetFeatureFlagUseCase } from '@/modules/feature-flags/services/use-cases/set-feature-flag.use-case.js';

const prefixes = ['release_', 'experiment_', 'ops_', 'permission_'];

describe('flag catalog', () => {
  it('names every flag, gives it an owner, and dates release flags', () => {
    for (const flag of flagCatalog()) {
      expect(flag.key.length).toBeGreaterThan(0);
      expect(flag.owner.length).toBeGreaterThan(0);
      expect(flag.description.length).toBeGreaterThan(0);
      expect(flag.apps.length).toBeGreaterThan(0);
      expect(prefixes.some((prefix) => flag.key.startsWith(prefix))).toBe(true);

      if (flag.type === 'release' || flag.type === 'experiment') {
        expect(flag.expectedRemovalDate).toBeTruthy();
      }
    }
  });
});

function configFor(env: 'development' | 'test' | 'production') {
  return {
    get: () => ({ env }),
  } as unknown as ConfigService<AppConfig, true>;
}

describe('feature flag use cases', () => {
  const stored = {
    key: 'ops_maintenance',
    enabled: true,
    updatedAt: new Date('2026-11-30T00:00:00.000Z'),
  };
  let findAll: ReturnType<typeof vi.fn<FeatureFlagRepository['findAll']>>;
  let findByKey: ReturnType<typeof vi.fn<FeatureFlagRepository['findByKey']>>;
  let save: ReturnType<typeof vi.fn<FeatureFlagRepository['save']>>;
  let repository: FeatureFlagRepository;

  beforeEach(() => {
    findAll = vi.fn<FeatureFlagRepository['findAll']>(async () => [stored]);
    findByKey = vi.fn<FeatureFlagRepository['findByKey']>(async (key) =>
      key === stored.key ? stored : null);
    save = vi.fn<FeatureFlagRepository['save']>(async (key, enabled) => ({
      key,
      enabled,
      updatedAt: stored.updatedAt,
    }));
    repository = {
      findAll,
      findByKey,
      save,
    } as unknown as FeatureFlagRepository;
  });

  it('lists catalog flags and treats a missing row as off', async () => {
    findAll.mockResolvedValue([]);
    const useCase = new ListFeatureFlagsUseCase(repository, configFor('test'));
    const flags = await useCase.execute();
    const maintenance = flags.find((flag) => flag.key === 'ops_maintenance');

    expect(maintenance).toMatchObject({
      enabled: false,
      adjustable: true,
      updatedAt: null,
    });
    expect(
      flags.find((flag) => flag.key === 'ops_dev_email_password'),
    ).toMatchObject({
      enabled: false,
      adjustable: false,
    });
  });

  it('keeps a saved flag on', async () => {
    const useCase = new ListFeatureFlagsUseCase(
      repository,
      configFor('development'),
    );
    const flags = await useCase.execute();

    expect(
      flags.find((flag) => flag.key === 'ops_dev_email_password'),
    ).toMatchObject({ enabled: true, adjustable: false });

    expect(flags.find((flag) => flag.key === 'ops_maintenance')).toMatchObject({
      enabled: true,
    });
  });

  it('rejects a key that is not in the catalog', async () => {
    const useCase = new SetFeatureFlagUseCase(repository);

    await expect(useCase.execute('unknown', true)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(save).not.toHaveBeenCalled();
  });

  it('saves a catalog flag', async () => {
    const useCase = new SetFeatureFlagUseCase(repository);
    const flag = await useCase.execute('ops_maintenance', false);

    expect(save).toHaveBeenCalledWith('ops_maintenance', false);
    expect(flag.enabled).toBe(false);
  });

  it('evaluates a missing flag as off', async () => {
    findByKey.mockResolvedValue(null);
    const useCase = new EvaluateFeatureFlagUseCase(
      repository,
      configFor('test'),
    );

    await expect(useCase.execute('OPS_MAINTENANCE')).resolves.toBe(false);
  });

  it('evaluates a saved flag', async () => {
    const useCase = new EvaluateFeatureFlagUseCase(
      repository,
      configFor('test'),
    );

    await expect(useCase.execute('OPS_MAINTENANCE')).resolves.toBe(true);
  });

  it('turns email sign-in on only in development', async () => {
    const development = new EvaluateFeatureFlagUseCase(
      repository,
      configFor('development'),
    );
    const production = new EvaluateFeatureFlagUseCase(
      repository,
      configFor('production'),
    );

    await expect(development.execute('DEV_EMAIL_PASSWORD')).resolves.toBe(true);
    await expect(production.execute('DEV_EMAIL_PASSWORD')).resolves.toBe(false);
    expect(findByKey).not.toHaveBeenCalled();
  });

  it('refuses to save an environment flag', async () => {
    const useCase = new SetFeatureFlagUseCase(repository);

    await expect(
      useCase.execute('ops_dev_email_password', true),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(save).not.toHaveBeenCalled();
  });
});
