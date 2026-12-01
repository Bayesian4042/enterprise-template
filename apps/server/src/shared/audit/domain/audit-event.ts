export const AUDIT_EVENT = 'audit.recorded';

export type AuditOutcome = 'success' | 'failure';

/** What a caller records. Request details are filled in when the entry is recorded. */
export interface AuditEntry {
  /** Dotted name of what happened, e.g. `users.role_changed` or `auth.callback.microsoft`. */
  action: string;
  /** @default 'success' */
  outcome?: AuditOutcome;
  /** User who did it, when known. */
  actorId?: string;
  /** Record it happened to. */
  target?: { type: string; id?: string };
  /** Extra detail. Never put passwords, tokens or other secrets here. */
  metadata?: Record<string, unknown>;
}

export interface AuditEvent extends AuditEntry {
  outcome: AuditOutcome;
  requestId?: string;
  ipAddress?: string;
  userAgent?: string;
  occurredAt: Date;
}
