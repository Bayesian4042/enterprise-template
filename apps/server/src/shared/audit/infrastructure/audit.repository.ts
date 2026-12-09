import { Injectable } from '@nestjs/common';
import type { Prisma } from '@repo/database';
import type { AuditEvent } from '@/shared/audit/domain/audit-event.js';
import type { AuditRepositoryPort } from '@/shared/audit/ports/audit.repository.port.js';
import { PrismaService } from '@/shared/database/prisma.service.js';

@Injectable()
export class AuditRepository implements AuditRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(event: AuditEvent): Promise<void> {
    await this.prisma.client.auditLog.create({
      data: {
        action: event.action,
        outcome: event.outcome,
        actorId: event.actorId,
        targetType: event.target?.type,
        targetId: event.target?.id,
        metadata: event.metadata as Prisma.InputJsonValue | undefined,
        requestId: event.requestId,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        createdAt: event.occurredAt,
      },
    });
  }
}
