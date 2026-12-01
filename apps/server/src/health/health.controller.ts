import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  PrismaHealthIndicator,
} from '@nestjs/terminus';
import { Throttle } from '@nestjs/throttler';
import { Public } from '@/shared/auth/decorators/public.decorator.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

const PROBE_LIMIT = { limit: 2, ttl: 60_000 };

@Public()
@Throttle({ short: PROBE_LIMIT, long: PROBE_LIMIT })
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: PrismaHealthIndicator,
    private readonly prisma: PrismaService,
  ) {}

  @Get('live')
  @HealthCheck()
  live() {
    return this.health.check([]);
  }

  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      () => this.database.pingCheck('database', this.prisma.client),
    ]);
  }
}
