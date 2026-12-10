import { registerAs } from '@nestjs/config';
import { currentEnv } from '@/config/env.js';

export interface DatabaseConfig {
  url: string;
}

export const databaseConfig = registerAs('database', (): DatabaseConfig => ({
  url: currentEnv().DATABASE_URL,
}));
