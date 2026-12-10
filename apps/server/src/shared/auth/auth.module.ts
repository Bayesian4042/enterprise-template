import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { appConfig, type AppConfig } from '@/config/app.config.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import { AUTH, createAuth } from '@/shared/auth/auth.js';
import {
  authConfig,
  type AuthConfig,
} from '@/shared/auth/config/auth.config.js';
import { AuthGuard } from '@/shared/auth/guards/auth.guard.js';
import { PoliciesGuard } from '@/shared/auth/guards/policies.guard.js';
import { AbilityFactory } from '@/shared/auth/policies/ability.factory.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

@Module({
  imports: [PrismaModule, ConfigModule.forFeature(authConfig)],
  providers: [
    {
      provide: AUTH,
      inject: [PrismaService, appConfig.KEY, authConfig.KEY, AuditService],
      useFactory: (
        prisma: PrismaService,
        app: AppConfig,
        auth: AuthConfig,
        audit: AuditService,
      ) => createAuth(prisma.client, { env: app.env, ...auth }, { audit }),
    },
    AbilityFactory,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: PoliciesGuard },
  ],
  exports: [AUTH, AbilityFactory],
})
export class AuthModule {}
