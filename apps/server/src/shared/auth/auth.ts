import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin, twoFactor } from 'better-auth/plugins';
import type { PrismaClient } from '@repo/database';
import { isEnabledForEnv } from '@repo/flags';
import type { NodeEnv } from '@/config/env.validation.js';
import { createAuthAuditHooks } from '@/shared/audit/controllers/auth-audit.hooks.js';
import type { AuditService } from '@/shared/audit/services/audit.service.js';
import type { AuthConfig } from '@/shared/auth/config/auth.config.js';

export const AUTH = Symbol('Auth');

type AuthSettings = AuthConfig & { env: NodeEnv };

const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;

interface AuthDeps {
  audit: AuditService;
}

export function createAuth(
  prisma: PrismaClient,
  settings: AuthSettings,
  { audit }: AuthDeps,
) {
  const production = settings.env === 'production';
  const emailPassword = isEnabledForEnv('DEV_EMAIL_PASSWORD', settings.env);

  return betterAuth({
    appName: 'Enterprise Template',
    secret: settings.secret,
    baseURL: settings.url,
    trustedOrigins: settings.trustedOrigins,
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: {
      enabled: emailPassword,
      disableSignUp: !emailPassword,
      requireEmailVerification: false,
      autoSignIn: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    socialProviders: {
      microsoft: {
        clientId: settings.microsoft.clientId,
        clientSecret: settings.microsoft.clientSecret,
        tenantId: settings.microsoft.tenantId,
        disableImplicitSignUp: settings.disableSignUp,
        prompt: 'select_account',
      },
    },
    session: {
      expiresIn: 7 * DAY,
      updateAge: DAY,
      freshAge: 15 * MINUTE,
    },
    rateLimit: {
      enabled: settings.env !== 'test',
      storage: 'database',
      window: MINUTE,
      max: 100,
      customRules: {
        '/sign-in/*': { window: MINUTE, max: 10 },
        '/sign-up/*': { window: MINUTE, max: 10 },
        '/callback/*': { window: MINUTE, max: 10 },
        '/two-factor/*': { window: MINUTE, max: 5 },
      },
    },
    advanced: {
      useSecureCookies: production,
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' },
      ...(settings.trustedProxies.length > 0
        ? { ipAddress: { trustedProxies: settings.trustedProxies } }
        : {}),
    },
    plugins: [
      admin({ defaultRole: 'user', adminRoles: ['admin'] }),
      twoFactor({ issuer: 'Enterprise Template' }),
    ],
    ...createAuthAuditHooks(audit),
  });
}

export type Auth = ReturnType<typeof createAuth>;
