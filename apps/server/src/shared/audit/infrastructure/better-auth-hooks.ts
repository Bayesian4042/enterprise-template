import type { BetterAuthOptions } from 'better-auth';
import { createAuthMiddleware, isAPIError } from 'better-auth/api';
import type { AuditService } from '@/shared/audit/services/audit.service.js';

const AUDITED_PATHS = [
  '/sign-in/',
  '/callback/',
  '/sign-up/',
  '/sign-out',
  '/revoke-',
  '/two-factor/',
  '/admin/',
];

/** Publishes Better Auth activity as audit events: `/callback/microsoft` becomes `auth.callback.microsoft`. */
export function createAuditHooks(audit: AuditService) {
  return {
    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        if (!AUDITED_PATHS.some((path) => ctx.path.startsWith(path))) {
          return;
        }

        const returned = ctx.context.returned;
        const failed = isAPIError(returned);
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        const targetUserId =
          typeof body['userId'] === 'string' ? body['userId'] : undefined;

        audit.record({
          action: `auth${ctx.path.replaceAll('/', '.')}`,
          outcome: failed ? 'failure' : 'success',
          actorId:
            ctx.context.session?.user.id ?? ctx.context.newSession?.user.id,
          target: targetUserId ? { type: 'User', id: targetUserId } : undefined,
          metadata: {
            email:
              typeof body['email'] === 'string' ? body['email'] : undefined,
            status: failed ? returned.status : undefined,
          },
        });
      }),
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            audit.record({
              action: 'auth.user.created',
              actorId: user.id,
              target: { type: 'User', id: user.id },
            });
          },
        },
        update: {
          after: async (user, ctx) => {
            audit.record({
              action: 'auth.user.updated',
              actorId: ctx?.context.session?.user.id,
              target: { type: 'User', id: user.id },
              metadata: { role: user['role'], banned: user['banned'] },
            });
          },
        },
        delete: {
          after: async (user, ctx) => {
            audit.record({
              action: 'auth.user.deleted',
              actorId: ctx?.context.session?.user.id,
              target: { type: 'User', id: user.id },
            });
          },
        },
      },
      session: {
        create: {
          after: async (session) => {
            audit.record({
              action: 'auth.session.created',
              actorId: session.userId,
              target: { type: 'Session', id: session.id },
              metadata: { impersonatedBy: session['impersonatedBy'] },
            });
          },
        },
      },
    },
  } satisfies Pick<BetterAuthOptions, 'hooks' | 'databaseHooks'>;
}
