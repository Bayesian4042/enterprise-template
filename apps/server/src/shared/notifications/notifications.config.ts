import { registerAs } from '@nestjs/config';
import { currentEnv } from '@/config/env.validation.js';

export interface NotificationsConfig {
  azure?: {
    connectionString: string;
    from: string;
  };
}

export const notificationsConfig = registerAs(
  'notifications',
  (): NotificationsConfig => {
    const env = currentEnv();

    return {
      azure:
        env.AZURE_COMMUNICATION_CONNECTION_STRING && env.EMAIL_FROM
          ? {
              connectionString: env.AZURE_COMMUNICATION_CONNECTION_STRING,
              from: env.EMAIL_FROM,
            }
          : undefined,
    };
  },
);
