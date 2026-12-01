import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

/**
 * Per-IP rate limit for Nest routes. Counters live in memory, so each instance
 * limits independently; use a shared storage (e.g. Redis) when running several.
 * Better Auth rate-limits `/api/auth/*` itself.
 */
@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        { name: 'short', ttl: 1_000, limit: 20 },
        { name: 'long', ttl: 60_000, limit: 300 },
      ],
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class SecurityModule {}
