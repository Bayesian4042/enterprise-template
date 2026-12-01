import { HealthCheckService, PrismaHealthIndicator } from '@nestjs/terminus';
import { HealthController } from '@/health/health.controller.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

describe('HealthController', () => {
  const check = vi.fn(async (indicators: ReadonlyArray<() => unknown>) => {
    for (const indicator of indicators) indicator();

    return { status: 'ok' as const };
  });
  const pingCheck = vi.fn(() => 'attempt');
  const client = {};
  const controller = new HealthController(
    { check } as unknown as HealthCheckService,
    { pingCheck } as unknown as PrismaHealthIndicator,
    { client } as unknown as PrismaService,
  );

  beforeEach(() => {
    check.mockClear();
    pingCheck.mockClear();
  });

  it('reports the process as live without calling the database', async () => {
    await controller.live();

    expect(check).toHaveBeenCalledWith([]);
    expect(pingCheck).not.toHaveBeenCalled();
  });

  it('pings the database for readiness', async () => {
    await controller.ready();

    expect(pingCheck).toHaveBeenCalledWith('database', client);
  });
});
