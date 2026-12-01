import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from '@/shared/database/prisma.module.js';
import { AuditInterceptor } from '@/shared/audit/controllers/audit.interceptor.js';
import { AuditRepository } from '@/shared/audit/infrastructure/audit.repository.js';
import { AuditListener } from '@/shared/audit/listeners/audit.listener.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import { RecordAuditUseCase } from '@/shared/audit/services/use-cases/record-audit.use-case.js';

@Global()
@Module({
  imports: [PrismaModule],
  providers: [
    AuditService,
    RecordAuditUseCase,
    AuditRepository,
    AuditListener,
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
  exports: [AuditService],
})
export class AuditModule {}
