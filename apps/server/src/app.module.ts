import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuditModule } from '@/shared/audit/audit.module.js';
import { FeatureFlagsModule } from '@/modules/feature-flags/feature-flags.module.js';
import { UsersModule } from '@/modules/users/users.module.js';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { toAppConfig } from '@/shared/config/configuration.js';
import { validateEnv } from '@/shared/config/env.js';
import { SecurityModule } from '@/shared/security/security.module.js';
import { HealthModule } from '@/health/health.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: (raw: Record<string, unknown>) => toAppConfig(validateEnv(raw)),
    }),
    EventEmitterModule.forRoot(),
    SecurityModule,
    AuditModule,
    AuthModule,
    HealthModule,
    UsersModule,
    FeatureFlagsModule,
  ],
})
export class AppModule {}
