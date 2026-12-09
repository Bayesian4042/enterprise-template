import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AUDIT_EVENT,
  type AuditEvent,
} from '@/shared/audit/domain/audit-event.js';
import { AuditRepositoryPort } from '@/shared/audit/ports/audit.repository.port.js';

@Injectable()
export class AuditListener {
  private readonly logger = new Logger('Audit');

  constructor(private readonly audits: AuditRepositoryPort) {}

  @OnEvent(AUDIT_EVENT, { async: true, promisify: true })
  async handle(event: AuditEvent): Promise<void> {
    this.logger.log({ audit: true, ...event });

    try {
      await this.audits.save(event);
    } catch (error) {
      this.logger.error({
        msg: 'Failed to store audit entry',
        audit: true,
        action: event.action,
        err: error,
      });
    }
  }
}
