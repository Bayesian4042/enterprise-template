import type { Env } from '@/config/env.schema.js';

const SECURE_SSL_MODES = ['require', 'verify-ca', 'verify-full'];

const MICROSOFT_TENANTS = ['common', 'organizations', 'consumers'];

const MICROSOFT_TENANT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function environmentProblems(env: Env): string[] {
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

function parseUrl(value: string): URL | undefined {
  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}
