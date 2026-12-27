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
  AZURE_COMMUNICATION_CONNECTION_STRING?: string | undefined;
  EMAIL_FROM?: string | undefined;
}

const SECURE_SSL_MODES = ['require', 'verify-ca', 'verify-full'];

const MICROSOFT_TENANTS = ['common', 'organizations', 'consumers'];

const MICROSOFT_TENANT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateEnv(raw: Record<string, unknown>): Env {
  const problems: string[] = [];

  const optional = (name: string): string | undefined => {
    const value = raw[name];
    return typeof value === 'string' && value.trim() !== ''
      ? value.trim()
      : undefined;
  };

  const required = (name: string): string => {
    const value = optional(name);
    if (value === undefined) {
      problems.push(`${name} is required`);
      return '';
    }
    return value;
  };

  const oneOf = <T extends string>(
    name: string,
    allowed: readonly T[],
    fallback: T,
  ): T => {
    const value = optional(name) ?? fallback;
    if (!(allowed as readonly string[]).includes(value)) {
      problems.push(`${name} must be one of: ${allowed.join(', ')}`);
      return fallback;
    }
    return value as T;
  };

  const boolean = (name: string): boolean => {
    const value = optional(name)?.toLowerCase();
    if (value === undefined || value === 'false' || value === '0') {
      return false;
    }
    if (value === 'true' || value === '1') {
      return true;
    }
    problems.push(`${name} must be true or false`);
    return false;
  };

  const list = (name: string): string[] =>
    (optional(name) ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

  const nodeEnv = oneOf('NODE_ENV', NODE_ENVS, 'development');
  const production = nodeEnv === 'production';

  const port = Number(raw['PORT'] ?? 3000);
  if (!Number.isInteger(port) || port <= 0) {
    problems.push('PORT must be a positive integer');
  }

  const env: Env = {
    NODE_ENV: nodeEnv,
    PORT: port,
    LOG_LEVEL: oneOf('LOG_LEVEL', LOG_LEVELS, 'info'),
    DATABASE_URL: required('DATABASE_URL'),
    BETTER_AUTH_SECRET: required('BETTER_AUTH_SECRET'),
    BETTER_AUTH_URL: required('BETTER_AUTH_URL'),
    TRUSTED_ORIGINS: list('TRUSTED_ORIGINS'),
    TRUSTED_PROXIES: list('TRUSTED_PROXIES'),
    AUTH_DISABLE_SIGN_UP: boolean('AUTH_DISABLE_SIGN_UP'),
    MICROSOFT_CLIENT_ID: required('MICROSOFT_CLIENT_ID'),
    MICROSOFT_CLIENT_SECRET: required('MICROSOFT_CLIENT_SECRET'),
    MICROSOFT_TENANT_ID: required('MICROSOFT_TENANT_ID'),
    REDIS_URL: required('REDIS_URL'),
    AZURE_COMMUNICATION_CONNECTION_STRING: optional(
      'AZURE_COMMUNICATION_CONNECTION_STRING',
    ),
    EMAIL_FROM: optional('EMAIL_FROM'),
  };

  if (env.REDIS_URL) {
    const protocol = parseUrl(env.REDIS_URL)?.protocol;
    if (protocol !== 'redis:' && protocol !== 'rediss:') {
      problems.push('REDIS_URL must start with redis:// or rediss://');
    } else if (production && protocol !== 'rediss:') {
      problems.push('REDIS_URL must use rediss:// (TLS) in production');
    }
  }

  const sendsEmail =
    production ||
    env.AZURE_COMMUNICATION_CONNECTION_STRING !== undefined ||
    env.EMAIL_FROM !== undefined;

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

  if (
    env.MICROSOFT_TENANT_ID &&
    !MICROSOFT_TENANTS.includes(env.MICROSOFT_TENANT_ID) &&
    !MICROSOFT_TENANT_ID.test(env.MICROSOFT_TENANT_ID)
  ) {
    problems.push(
      'MICROSOFT_TENANT_ID must be a tenant GUID, or common, organizations, or consumers',
    );
  }

  if (env.BETTER_AUTH_SECRET && env.BETTER_AUTH_SECRET.length < 32) {
    problems.push('BETTER_AUTH_SECRET must be at least 32 characters');
  }

  if (env.BETTER_AUTH_URL) {
    const url = parseUrl(env.BETTER_AUTH_URL);
    if (!url) {
      problems.push('BETTER_AUTH_URL must be a valid URL');
    } else if (production && url.protocol !== 'https:') {
      problems.push('BETTER_AUTH_URL must use https in production');
    }
  }

  if (env.TRUSTED_ORIGINS.length === 0) {
    problems.push('TRUSTED_ORIGINS must list at least one origin');
  }
  for (const origin of env.TRUSTED_ORIGINS) {
    const url = parseUrl(origin);
    if (!url || url.origin !== origin) {
      problems.push(
        `TRUSTED_ORIGINS entry "${origin}" must be an exact origin such as https://app.example.com (no wildcard, path or trailing slash)`,
      );
    } else if (production && url.protocol !== 'https:') {
      problems.push(
        `TRUSTED_ORIGINS entry "${origin}" must use https in production`,
      );
    }
  }

  if (production && env.DATABASE_URL) {
    const sslMode = parseUrl(env.DATABASE_URL)?.searchParams.get('sslmode');
    if (!sslMode || !SECURE_SSL_MODES.includes(sslMode)) {
      problems.push(
        `DATABASE_URL must set sslmode to one of ${SECURE_SSL_MODES.join(', ')} in production`,
      );
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid environment:\n- ${problems.join('\n- ')}`);
  }

  return env;
}

function parseUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}
