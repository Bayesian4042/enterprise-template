export const AUDIT_EVENT = 'audit.recorded';

export type AuditOutcome = 'success' | 'failure';

export interface AuditEntry {
  /** Dotted name of what happened, e.g. `users.role_changed` or `auth.callback.microsoft`. */
  action: string;
  /** @default 'success' */
  outcome?: AuditOutcome;
  /** User who did it, when known. */
  actorId?: string | undefined;
  /** Record it happened to. */
  target?: { type: string; id?: string | undefined } | undefined;
  /** Extra detail. Never put passwords, tokens or other secrets here. */
  metadata?: Record<string, unknown>;
}

export interface AuditEvent extends AuditEntry {
  outcome: AuditOutcome;
  requestId?: string | undefined;
  ipAddress?: string | undefined;
  userAgent?: string | undefined;
  occurredAt: Date;
}
