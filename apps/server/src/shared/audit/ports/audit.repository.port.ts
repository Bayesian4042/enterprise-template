import type { AuditEvent } from '@/shared/audit/domain/audit-event.js';

export abstract class AuditRepositoryPort {
  abstract save(event: AuditEvent): Promise<void>;
}
