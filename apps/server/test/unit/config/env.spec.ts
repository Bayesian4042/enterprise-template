import { appConfig } from '@/config/app.config.js';
import { loadEnv, validateEnv } from '@/config/env.validation.js';
import { authConfig } from '@/shared/auth/config/auth.config.js';
import { databaseConfig } from '@/shared/database/config/database.config.js';
import { notificationsConfig } from '@/shared/notifications/notifications.config.js';
import { queueConfig } from '@/shared/queue/config/queue.config.js';

const valid = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/app',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  MICROSOFT_CLIENT_ID: '00000000-0000-0000-0000-000000000000',
  MICROSOFT_CLIENT_SECRET: 'microsoft-client-secret',
  MICROSOFT_TENANT_ID: '11111111-1111-1111-1111-111111111111',
  REDIS_URL: 'redis://localhost:6379',
};

const production = {
  ...valid,
  NODE_ENV: 'production',
  DATABASE_URL: `${valid.DATABASE_URL}?sslmode=require`,
  BETTER_AUTH_URL: 'https://api.example.com',
  TRUSTED_ORIGINS: 'https://app.example.com',
  REDIS_URL: 'rediss://cache.example.com:6380',
  AZURE_COMMUNICATION_CONNECTION_STRING:
    'endpoint=https://mail.communication.azure.com/;accesskey=key',
  EMAIL_FROM: 'DoNotReply@example.com',
};

describe('validateEnv', () => {
  it('parses a valid environment and applies defaults', () => {
    expect(
      validateEnv({
        ...valid,
        TRUSTED_ORIGINS: 'http://localhost:3001, http://localhost:3002',
      }),
    ).toEqual({
      ...valid,
      NODE_ENV: 'development',
      PORT: 3000,
      LOG_LEVEL: 'info',
      TRUSTED_ORIGINS: ['http://localhost:3001', 'http://localhost:3002'],
      TRUSTED_PROXIES: [],
      AUTH_DISABLE_SIGN_UP: false,
    });
  });

  it('registers the global app settings and each module namespace', () => {
    loadEnv({
      ...valid,
      TRUSTED_ORIGINS: 'http://localhost:3001',
    });

    expect(appConfig()).toEqual({
      env: 'development',
      port: 3000,
      logLevel: 'info',
    });
    expect(databaseConfig()).toEqual({ url: valid.DATABASE_URL });
    expect(authConfig()).toEqual({
      secret: valid.BETTER_AUTH_SECRET,
      url: valid.BETTER_AUTH_URL,
      trustedOrigins: ['http://localhost:3001'],
      trustedProxies: [],
      disableSignUp: false,
      microsoft: {
        clientId: valid.MICROSOFT_CLIENT_ID,
        clientSecret: valid.MICROSOFT_CLIENT_SECRET,
        tenantId: valid.MICROSOFT_TENANT_ID,
      },
    });
    expect(queueConfig()).toEqual({ redisUrl: valid.REDIS_URL });
    expect(notificationsConfig()).toEqual({ azure: undefined });
  });

  it('accepts a complete production environment', () => {
    loadEnv(production);

    expect(notificationsConfig()).toEqual({
      azure: {
        connectionString: production.AZURE_COMMUNICATION_CONNECTION_STRING,
        from: production.EMAIL_FROM,
      },
    });
  });

  it('requires TLS to Redis and an email provider in production', () => {
    expect(() =>
      validateEnv({
        ...production,
        REDIS_URL: 'redis://cache.example.com:6379',
        AZURE_COMMUNICATION_CONNECTION_STRING: '',
        EMAIL_FROM: '',
      })).toThrow(
      /REDIS_URL must use rediss:\/\/[\s\S]*AZURE_COMMUNICATION_CONNECTION_STRING is required in production[\s\S]*EMAIL_FROM is required in production/,
    );
  });

  it('requires a sender address once Azure is configured', () => {
    expect(() =>
      validateEnv({
        ...valid,
        TRUSTED_ORIGINS: 'http://localhost:3001',
        AZURE_COMMUNICATION_CONNECTION_STRING:
          production.AZURE_COMMUNICATION_CONNECTION_STRING,
      })).toThrow(/EMAIL_FROM is required when/);
  });

  it('lists every problem at once', () => {
    expect(() =>
      validateEnv({ PORT: 'abc', BETTER_AUTH_SECRET: 'short' })).toThrow(
      /PORT must be a positive integer[\s\S]*DATABASE_URL is required[\s\S]*BETTER_AUTH_URL is required[\s\S]*at least 32 characters/,
    );
  });

  it('lists a field error and a production rule together', () => {
    expect(() =>
      validateEnv({
        ...production,
        PORT: 'abc',
        REDIS_URL: 'redis://cache.example.com:6379',
      })).toThrow(
      /PORT must be a positive integer[\s\S]*REDIS_URL must use rediss:\/\//,
    );
  });
});
