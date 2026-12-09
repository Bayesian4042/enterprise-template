import { Injectable } from '@nestjs/common';
import type { AuditEntry } from '@/shared/audit/domain/audit-event.js';
import { RecordAuditUseCase } from '@/shared/audit/services/use-cases/record-audit.use-case.js';

@Injectable()
export class AuditService {
  constructor(private readonly recordAudit: RecordAuditUseCase) {}

  record(entry: AuditEntry): void {
    this.recordAudit.execute(entry);
  }
}
