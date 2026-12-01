import { toAppConfig } from '@/shared/config/configuration.js';
import { validateEnv } from '@/shared/config/env.js';

const valid = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/app',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  MICROSOFT_CLIENT_ID: '00000000-0000-0000-0000-000000000000',
  MICROSOFT_CLIENT_SECRET: 'microsoft-client-secret',
  MICROSOFT_TENANT_ID: '11111111-1111-1111-1111-111111111111',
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

  it('groups a valid environment into application config', () => {
    expect(
      toAppConfig(
        validateEnv({
          ...valid,
          TRUSTED_ORIGINS: 'http://localhost:3001',
        }),
      ),
    ).toEqual({
      app: { env: 'development', port: 3000, logLevel: 'info' },
      database: { url: valid.DATABASE_URL },
      auth: {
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
      },
    });
  });

  it('lists every problem at once', () => {
    expect(() =>
      validateEnv({ PORT: 'abc', BETTER_AUTH_SECRET: 'short' })).toThrow(
      /PORT must be a positive integer[\s\S]*DATABASE_URL is required[\s\S]*BETTER_AUTH_URL is required[\s\S]*at least 32 characters/,
    );
  });
});
