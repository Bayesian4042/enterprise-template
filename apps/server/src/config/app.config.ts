import {
  validateEnv,
  type Env,
  type LogLevel,
  type NodeEnv,
} from '@/config/env.js';

export interface AppConfig {
  app: {
    env: NodeEnv;
    port: number;
    logLevel: LogLevel;
  };
  database: {
    url: string;
  };
  auth: {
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
  };
  queue: {
    redisUrl: string;
  };
  notifications: {
    azure?: {
      connectionString: string;
      from: string;
    };
  };
}

export function configEnvFile(nodeEnv: string | undefined): string {
  if (nodeEnv === 'development' || nodeEnv === 'test') {
    return `.env.${nodeEnv}`;
  }

  return '.env';
}

export function loadConfig(raw: Record<string, unknown>): AppConfig {
  return toAppConfig(validateEnv(raw));
}

export function toAppConfig(env: Env): AppConfig {
  return {
    app: {
      env: env.NODE_ENV,
      port: env.PORT,
      logLevel: env.LOG_LEVEL,
    },
    database: {
      url: env.DATABASE_URL,
    },
    auth: {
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
    },
    queue: {
      redisUrl: env.REDIS_URL,
    },
    notifications: {
      azure:
        env.AZURE_COMMUNICATION_CONNECTION_STRING && env.EMAIL_FROM
          ? {
              connectionString: env.AZURE_COMMUNICATION_CONNECTION_STRING,
              from: env.EMAIL_FROM,
            }
          : undefined,
    },
  };
}
