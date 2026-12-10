import { registerAs } from '@nestjs/config';
import { currentEnv } from '@/config/env.validation.js';

export interface QueueConfig {
  redisUrl: string;
}

export const queueConfig = registerAs('queue', (): QueueConfig => ({
  redisUrl: currentEnv().REDIS_URL,
}));
