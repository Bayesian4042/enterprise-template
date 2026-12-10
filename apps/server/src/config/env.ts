import { environmentProblems } from '@/config/env.rules.js';
import { EnvSchema, readDraft, type Env } from '@/config/env.schema.js';

export {
  LOG_LEVELS,
  NODE_ENVS,
  type Env,
  type LogLevel,
  type NodeEnv,
} from '@/config/env.schema.js';

let validated: Env | undefined;

export function loadEnv(raw: Record<string, unknown>): Env {
  validated = validateEnv(raw);

  return validated;
}

export function currentEnv(): Env {
  if (!validated) {
    throw new Error('Environment has not been validated');
  }

  return validated;
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const parsed = EnvSchema.safeParse(raw);
  const problems = parsed.success
    ? environmentProblems(parsed.data)
    : [
        ...parsed.error.issues.map((issue) => issue.message),
        ...environmentProblems(readDraft(raw)),
      ];

  if (!parsed.success || problems.length > 0) {
    throw new Error(`Invalid environment:\n- ${problems.join('\n- ')}`);
  }

  return parsed.data;
}
