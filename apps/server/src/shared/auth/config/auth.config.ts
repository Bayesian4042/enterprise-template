import { registerAs } from '@nestjs/config';
import { currentEnv } from '@/config/env.validation.js';

export interface AuthConfig {
  secret: string;
  url: string;
  trustedOrigins: string[];
  trustedProxies: string[];
  disableSignUp: boolean;
  microsoft: {
    clientId: string;
    clientSecret: string;
    tenantId: string;
  };
}

export const authConfig = registerAs('auth', (): AuthConfig => {
  const env = currentEnv();

  return {
    secret: env.BETTER_AUTH_SECRET,
    url: env.BETTER_AUTH_URL,
    trustedOrigins: env.TRUSTED_ORIGINS,
    trustedProxies: env.TRUSTED_PROXIES,
    disableSignUp: env.AUTH_DISABLE_SIGN_UP,
    microsoft: {
      clientId: env.MICROSOFT_CLIENT_ID,
      clientSecret: env.MICROSOFT_CLIENT_SECRET,
      tenantId: env.MICROSOFT_TENANT_ID,
    },
  };
});
