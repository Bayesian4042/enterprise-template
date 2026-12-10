import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ZodSerializerInterceptor } from 'nestjs-zod';
import { appConfig, configEnvFile } from '@/config/app.config.js';
import { loadEnv } from '@/config/env.validation.js';
import { HealthModule } from '@/health/health.module.js';
import { UsersModule } from '@/modules/users/users.module.js';
import { AuditModule } from '@/shared/audit/audit.module.js';
import { AuthModule } from '@/shared/auth/auth.module.js';
import { ExceptionModule } from '@/shared/exception/exception.module.js';
import { FeatureFlagsModule } from '@/shared/feature-flags/feature-flags.module.js';
import { QueueModule } from '@/shared/queue/queue.module.js';
import { SecurityModule } from '@/shared/security/security.module.js';
import { AppValidationPipe } from '@/shared/validation/app-validation.pipe.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: configEnvFile(process.env['NODE_ENV']),
      load: [appConfig],
      validate: (raw: Record<string, unknown>) => loadEnv(raw),
    }),
    EventEmitterModule.forRoot(),
    QueueModule,
    SecurityModule,
    ExceptionModule,
    AuditModule,
    AuthModule,
    HealthModule,
    UsersModule,
    FeatureFlagsModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: AppValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
  ],
})
export class AppModule {}
