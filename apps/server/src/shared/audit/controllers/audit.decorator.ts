import { SetMetadata } from '@nestjs/common';

export const AUDIT_METADATA = 'audit';

export interface AuditOptions {
  /** Type of record the route acts on, e.g. `User`. */
  target?: string;
  /** Route parameter holding that record's id, e.g. `id`. */
  targetParam?: string;
}

export interface AuditMetadata extends AuditOptions {
  action: string;
}

/**
 *
 * @example @Audit('users.updated', { target: 'User', targetParam: 'id' })
 */
export const Audit = (action: string, options: AuditOptions = {}) =>
  SetMetadata(AUDIT_METADATA, { action, ...options } satisfies AuditMetadata);
