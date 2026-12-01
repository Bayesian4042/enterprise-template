import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import type { AppConfig } from '@/shared/config/configuration.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { PrismaService } from '@/shared/database/prisma.service.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import { AUTH, createAuth } from '@/shared/auth/auth.js';
import { AuthGuard } from '@/shared/auth/guards/auth.guard.js';
import { PoliciesGuard } from '@/shared/auth/guards/policies.guard.js';

@Module({
  imports: [PrismaModule],
  providers: [
    {
      provide: AUTH,
      inject: [PrismaService, ConfigService, AuditService],
      useFactory: (
        prisma: PrismaService,
        config: ConfigService<AppConfig, true>,
        audit: AuditService,
      ) => {
        const app = config.get('app', { infer: true });
        const auth = config.get('auth', { infer: true });

        return createAuth(prisma.client, { env: app.env, ...auth }, { audit });
      },
    },
    AbilityFactory,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: PoliciesGuard },
  ],
  exports: [AUTH, AbilityFactory],
})
export class AuthModule {}
