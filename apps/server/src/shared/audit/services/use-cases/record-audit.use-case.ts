import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { currentRequestContext } from '@/shared/logging/request-context.js';
import {
  AUDIT_EVENT,
  type AuditEntry,
  type AuditEvent,
} from '@/shared/audit/domain/audit-event.js';

/** Turns an entry into an event and publishes it. Never waits and never throws. */
@Injectable()
export class RecordAuditUseCase {
  constructor(private readonly events: EventEmitter2) {}

  execute(entry: AuditEntry): void {
    const request = currentRequestContext();
    const event: AuditEvent = {
      ...entry,
      outcome: entry.outcome ?? 'success',
      requestId: request?.requestId,
      ipAddress: request?.ipAddress,
      userAgent: request?.userAgent,
      occurredAt: new Date(),
    };

    this.events.emit(AUDIT_EVENT, event);
  }
}
