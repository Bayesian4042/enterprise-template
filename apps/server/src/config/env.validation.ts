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

export interface Env {
  NODE_ENV: NodeEnv;
  PORT: number;
  LOG_LEVEL: LogLevel;
  DATABASE_URL: string;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  TRUSTED_ORIGINS: string[];
  TRUSTED_PROXIES: string[];
  AUTH_DISABLE_SIGN_UP: boolean;
  MICROSOFT_CLIENT_ID: string;
  MICROSOFT_CLIENT_SECRET: string;
  MICROSOFT_TENANT_ID: string;
  REDIS_URL: string;
  AZURE_COMMUNICATION_CONNECTION_STRING?: string;
  EMAIL_FROM?: string;
}

let validated: Env | undefined;

export function loadEnv(raw: Record<string, unknown>): Env {
  validated = validateEnv(raw);

  return validated;
}

export function currentEnv(): Env {
  if (!validated) {
    throw new Error('Environment has not been validated');
  }

  return validated;
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = EnvSchema.safeParse(raw);
  const env = parsed.success ? parsed.data : readDraft(raw);
  const problems = [
    ...(parsed.success
      ? []
      : parsed.error.issues.map((issue) => issue.message)),
    ...environmentProblems(env),
  ];

  if (problems.length > 0) {
    throw new Error(`Invalid environment:\n- ${problems.join('\n- ')}`);
  }

  return env;
}

const port = z.preprocess(
  (value: unknown) =>
    value == null
      ? 3000
      : Number(typeof value === 'string' ? value.trim() : value),
  z.number({ error: 'PORT must be a positive integer' }).int().positive(),
);

const variables = variablesFor({
  NODE_ENV: variable(
    oneOf('NODE_ENV', NODE_ENVS, 'development'),
    'development',
  ),
  PORT: variable(port, 0),
  LOG_LEVEL: variable(oneOf('LOG_LEVEL', LOG_LEVELS, 'info'), 'info'),
  DATABASE_URL: variable(requiredText('DATABASE_URL'), ''),
  BETTER_AUTH_URL: variable(requiredText('BETTER_AUTH_URL'), ''),
  BETTER_AUTH_SECRET: variable(requiredText('BETTER_AUTH_SECRET'), ''),
  TRUSTED_ORIGINS: variable(csv(), []),
  TRUSTED_PROXIES: variable(csv(), []),
  AUTH_DISABLE_SIGN_UP: variable(flag('AUTH_DISABLE_SIGN_UP'), false),
  MICROSOFT_CLIENT_ID: variable(requiredText('MICROSOFT_CLIENT_ID'), ''),
  MICROSOFT_CLIENT_SECRET: variable(
    requiredText('MICROSOFT_CLIENT_SECRET'),
    '',
  ),
  MICROSOFT_TENANT_ID: variable(requiredText('MICROSOFT_TENANT_ID'), ''),
  REDIS_URL: variable(requiredText('REDIS_URL'), ''),
  AZURE_COMMUNICATION_CONNECTION_STRING: variable(optionalText(), undefined),
  EMAIL_FROM: variable(optionalText(), undefined),
});

const EnvSchema = z.object(
  Object.fromEntries(
    (Object.keys(variables) as (keyof Env)[]).map((key) => [
      key,
      variables[key].schema,
    ]),
  ),
) as unknown as z.ZodType<Env>;

const SECURE_SSL_MODES = ['require', 'verify-ca', 'verify-full'];

const MICROSOFT_TENANTS = ['common', 'organizations', 'consumers'];

const MICROSOFT_TENANT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function environmentProblems(env: Env): string[] {
  return [
    ...redisProblems(env),
    ...emailProblems(env),
    ...tenantProblems(env),
    ...secretProblems(env),
    ...authUrlProblems(env),
    ...originProblems(env),
    ...databaseProblems(env),
  ];
}

function redisProblems(env: Env): string[] {
  if (!env.REDIS_URL) {
    return [];
  }

  const protocol = parseUrl(env.REDIS_URL)?.protocol;

  if (protocol !== 'redis:' && protocol !== 'rediss:') {
    return ['REDIS_URL must start with redis:// or rediss://'];
  }

  if (env.NODE_ENV === 'production' && protocol !== 'rediss:') {
    return ['REDIS_URL must use rediss:// (TLS) in production'];
  }

  return [];
}

function emailProblems(env: Env): string[] {
  const production = env.NODE_ENV === 'production';
  const sendsEmail =
    production ||
    env.AZURE_COMMUNICATION_CONNECTION_STRING !== undefined ||
    env.EMAIL_FROM !== undefined;
  const problems: string[] = [];

  if (sendsEmail && !env.AZURE_COMMUNICATION_CONNECTION_STRING) {
    problems.push(
      production
        ? 'AZURE_COMMUNICATION_CONNECTION_STRING is required in production'
        : 'AZURE_COMMUNICATION_CONNECTION_STRING is required when EMAIL_FROM is set',
    );
  }

  if (sendsEmail && !env.EMAIL_FROM) {
    problems.push(
      production
        ? 'EMAIL_FROM is required in production'
        : 'EMAIL_FROM is required when AZURE_COMMUNICATION_CONNECTION_STRING is set',
    );
  }

  return problems;
}

function tenantProblems(env: Env): string[] {
  if (
    !env.MICROSOFT_TENANT_ID ||
    MICROSOFT_TENANTS.includes(env.MICROSOFT_TENANT_ID) ||
    MICROSOFT_TENANT_ID.test(env.MICROSOFT_TENANT_ID)
  ) {
    return [];
  }

  return [
    'MICROSOFT_TENANT_ID must be a tenant GUID, or common, organizations, or consumers',
  ];
}

function secretProblems(env: Env): string[] {
  if (!env.BETTER_AUTH_SECRET || env.BETTER_AUTH_SECRET.length >= 32) {
    return [];
  }

  return ['BETTER_AUTH_SECRET must be at least 32 characters'];
}

function authUrlProblems(env: Env): string[] {
  if (!env.BETTER_AUTH_URL) {
    return [];
  }

  const url = parseUrl(env.BETTER_AUTH_URL);

  if (!url) {
    return ['BETTER_AUTH_URL must be a valid URL'];
  }

  if (env.NODE_ENV === 'production' && url.protocol !== 'https:') {
    return ['BETTER_AUTH_URL must use https in production'];
  }

  return [];
}

function originProblems(env: Env): string[] {
  const problems: string[] = [];
  const production = env.NODE_ENV === 'production';

  if (env.TRUSTED_ORIGINS.length === 0) {
    problems.push('TRUSTED_ORIGINS must list at least one origin');
  }

  for (const origin of env.TRUSTED_ORIGINS) {
    const url = parseUrl(origin);

    if (!url || url.origin !== origin) {
      problems.push(
        `TRUSTED_ORIGINS entry "${origin}" must be an exact origin such as https://app.example.com (no wildcard, path or trailing slash)`,
      );
      continue;
    }

    if (production && url.protocol !== 'https:') {
      problems.push(
        `TRUSTED_ORIGINS entry "${origin}" must use https in production`,
      );
    }
  }

  return problems;
}

function databaseProblems(env: Env): string[] {
  if (env.NODE_ENV !== 'production' || !env.DATABASE_URL) {
    return [];
  }

  const sslMode = parseUrl(env.DATABASE_URL)?.searchParams.get('sslmode');

  if (!sslMode || !SECURE_SSL_MODES.includes(sslMode)) {
    return [
      `DATABASE_URL must set sslmode to one of ${SECURE_SSL_MODES.join(', ')} in production`,
    ];
  }

  return [];
}

function readDraft(raw: Record<string, unknown>): Env {
  const entries = (Object.keys(variables) as (keyof Env)[]).map((key) => {
    const field = variables[key] as Variable<Env[keyof Env]>;
    const parsed = field.schema.safeParse(raw[key]);

    return [key, parsed.success ? parsed.data : field.fallback];
  });

  return Object.fromEntries(entries) as Env;
}

interface Variable<T> {
  schema: z.ZodType<T>;
  fallback: T;
}

function variablesFor<T extends { [K in keyof Env]-?: Variable<Env[K]> }>(
  fields: T,
) {
  return fields;
}

function variable<T>(schema: z.ZodType<T>, fallback: T): Variable<T> {
  return { schema, fallback };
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

function parseUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}
