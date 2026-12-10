import { registerAs } from '@nestjs/config';
import {
  currentEnv,
  type LogLevel,
  type NodeEnv,
} from '@/config/env.validation.js';

export interface AppConfig {
  env: NodeEnv;
  port: number;
  logLevel: LogLevel;
}

export function configEnvFile(nodeEnv: string | undefined): string {
  if (nodeEnv === 'development' || nodeEnv === 'test') {
    return `.env.${nodeEnv}`;
  }

  return '.env';
}

export const appConfig = registerAs('app', (): AppConfig => {
  const env = currentEnv();

  return {
    env: env.NODE_ENV,
    port: env.PORT,
    logLevel: env.LOG_LEVEL,
  };
});
