import { Injectable } from '@nestjs/common';
import type { AuditEntry } from '@/shared/audit/domain/audit-event.js';
import { createAuditHooks } from '@/shared/audit/infrastructure/better-auth-hooks.js';
import { RecordAuditUseCase } from '@/shared/audit/services/use-cases/record-audit.use-case.js';

/** The audit module's API. Other modules call `record` or `hooks`. */
@Injectable()
export class AuditService {
  constructor(private readonly recordAudit: RecordAuditUseCase) {}

  record(entry: AuditEntry): void {
    this.recordAudit.execute(entry);
  }

  /** Better Auth hooks that publish sign-in, account and admin activity. */
  hooks(): ReturnType<typeof createAuditHooks> {
    return createAuditHooks(this);
  }
}
