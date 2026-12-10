import { z } from 'zod';

export const NODE_ENVS = ['development', 'test', 'production'] as const;

export type NodeEnv = (typeof NODE_ENVS)[number];

export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

const nodeEnv = oneOf('NODE_ENV', NODE_ENVS, 'development');
const port = z.preprocess(
  (value: unknown) =>
    value == null
      ? 3000
      : Number(typeof value === 'string' ? value.trim() : value),
  z.number({ error: 'PORT must be a positive integer' }).int().positive(),
);
const logLevel = oneOf('LOG_LEVEL', LOG_LEVELS, 'info');
const databaseUrl = requiredText('DATABASE_URL');
const betterAuthSecret = requiredText('BETTER_AUTH_SECRET');
const betterAuthUrl = requiredText('BETTER_AUTH_URL');
const trustedOrigins = csv();
const trustedProxies = csv();
const disableSignUp = flag('AUTH_DISABLE_SIGN_UP');
const microsoftClientId = requiredText('MICROSOFT_CLIENT_ID');
const microsoftClientSecret = requiredText('MICROSOFT_CLIENT_SECRET');
const microsoftTenantId = requiredText('MICROSOFT_TENANT_ID');
const redisUrl = requiredText('REDIS_URL');
const azureConnectionString = optionalText();
const emailFrom = optionalText();

export const EnvSchema = z.object({
  NODE_ENV: nodeEnv,
  PORT: port,
  LOG_LEVEL: logLevel,
  DATABASE_URL: databaseUrl,
  BETTER_AUTH_URL: betterAuthUrl,
  BETTER_AUTH_SECRET: betterAuthSecret,
  TRUSTED_ORIGINS: trustedOrigins,
  TRUSTED_PROXIES: trustedProxies,
  AUTH_DISABLE_SIGN_UP: disableSignUp,
  MICROSOFT_CLIENT_ID: microsoftClientId,
  MICROSOFT_CLIENT_SECRET: microsoftClientSecret,
  MICROSOFT_TENANT_ID: microsoftTenantId,
  REDIS_URL: redisUrl,
  AZURE_COMMUNICATION_CONNECTION_STRING: azureConnectionString,
  EMAIL_FROM: emailFrom,
});

export type Env = z.infer<typeof EnvSchema>;

export function readDraft(raw: Record<string, unknown>): Env {
  return {
    NODE_ENV: read(nodeEnv, raw['NODE_ENV'], 'development'),
    PORT: read(port, raw['PORT'], 0),
    LOG_LEVEL: read(logLevel, raw['LOG_LEVEL'], 'info'),
    DATABASE_URL: read(databaseUrl, raw['DATABASE_URL'], ''),
    BETTER_AUTH_SECRET: read(betterAuthSecret, raw['BETTER_AUTH_SECRET'], ''),
    BETTER_AUTH_URL: read(betterAuthUrl, raw['BETTER_AUTH_URL'], ''),
    TRUSTED_ORIGINS: read(trustedOrigins, raw['TRUSTED_ORIGINS'], []),
    TRUSTED_PROXIES: read(trustedProxies, raw['TRUSTED_PROXIES'], []),
    AUTH_DISABLE_SIGN_UP: read(
      disableSignUp,
      raw['AUTH_DISABLE_SIGN_UP'],
      false,
    ),
    MICROSOFT_CLIENT_ID: read(
      microsoftClientId,
      raw['MICROSOFT_CLIENT_ID'],
      '',
    ),
    MICROSOFT_CLIENT_SECRET: read(
      microsoftClientSecret,
      raw['MICROSOFT_CLIENT_SECRET'],
      '',
    ),
    MICROSOFT_TENANT_ID: read(
      microsoftTenantId,
      raw['MICROSOFT_TENANT_ID'],
      '',
    ),
    REDIS_URL: read(redisUrl, raw['REDIS_URL'], ''),
    AZURE_COMMUNICATION_CONNECTION_STRING: read(
      azureConnectionString,
      raw['AZURE_COMMUNICATION_CONNECTION_STRING'],
      undefined,
    ),
    EMAIL_FROM: read(emailFrom, raw['EMAIL_FROM'], undefined),
  };
}

function read<T>(schema: z.ZodType<T>, value: unknown, fallback: T): T {
  const parsed = schema.safeParse(value);

  return parsed.success ? parsed.data : fallback;
}

function requiredText(name: string) {
  return z.preprocess(
    (value: unknown) => (typeof value === 'string' ? value.trim() : value),
    z
      .string({ error: `${name} is required` })
      .min(1, { error: `${name} is required` }),
  );
}

function optionalText() {
  return z.preprocess((value: unknown) => {
    if (typeof value !== 'string') {
      return undefined;
    }

    const trimmed = value.trim();

    return trimmed === '' ? undefined : trimmed;
  }, z.string().optional());
}

function oneOf<const T extends readonly [string, ...string[]]>(
  name: string,
  allowed: T,
  fallback: T[number],
) {
  return z.preprocess(
    (value: unknown) =>
      typeof value === 'string' && value.trim() !== ''
        ? value.trim()
        : undefined,
    z
      .enum(allowed, {
        error: `${name} must be one of: ${allowed.join(', ')}`,
      })
      .default(fallback),
  );
}

function flag(name: string) {
  return z.preprocess(
    (value: unknown) => {
      if (typeof value !== 'string') {
        return undefined;
      }

      const trimmed = value.trim().toLowerCase();

      return trimmed === '' ? undefined : trimmed;
    },
    z
      .enum(['true', 'false', '1', '0'], {
        error: `${name} must be true or false`,
      })
      .transform((value) => value === 'true' || value === '1')
      .optional()
      .default(false),
  );
}

function csv() {
  return z.preprocess((value: unknown) => {
    if (typeof value !== 'string') {
      return [];
    }

    return value
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item !== '');
  }, z.array(z.string()));
}
