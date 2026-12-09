import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AuditInterceptor } from '@/shared/audit/controllers/audit.interceptor.js';
import { AuditRepository } from '@/shared/audit/infrastructure/audit.repository.js';
import { AuditListener } from '@/shared/audit/listeners/audit.listener.js';
import { AuditRepositoryPort } from '@/shared/audit/ports/audit.repository.port.js';
import { AuditService } from '@/shared/audit/services/audit.service.js';
import { RecordAuditUseCase } from '@/shared/audit/services/use-cases/record-audit.use-case.js';
import { PrismaModule } from '@/shared/database/prisma.module.js';

@Global()
@Module({
  imports: [PrismaModule],
  providers: [
    AuditService,
    RecordAuditUseCase,
    { provide: AuditRepositoryPort, useClass: AuditRepository },
    AuditListener,
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
  exports: [AuditService],
})
export class AuditModule {}
