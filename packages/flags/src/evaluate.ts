import {
  FLAGS,
  type FlagDefinition,
  type FlagEnvironment,
  type FlagName,
} from './definitions.js';

export type FlagStates = Readonly<Partial<Record<string, boolean>>>;

export function flagCatalog(): readonly FlagDefinition[] {
  return Object.values(FLAGS);
}

export function flagByKey(key: string): FlagDefinition | undefined {
  return flagCatalog().find((flag) => flag.key === key);
}

export function isEnabled(states: FlagStates, name: FlagName): boolean {
  return states[FLAGS[name].key] ?? false;
}

export function isEnabledForEnv(
  name: FlagName,
  env: string | undefined,
): boolean {
  const environments = environmentsOf(name);

  if (!environments || !env) {
    return false;
  }

  return environments.some((allowed) => allowed === env);
}

function environmentsOf(
  name: FlagName,
): readonly FlagEnvironment[] | undefined {
  const flag: FlagDefinition = FLAGS[name];

  return flag.environments;
}
