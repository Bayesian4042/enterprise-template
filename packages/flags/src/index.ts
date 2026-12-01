export { FLAG_APPS, FLAG_TYPES, FLAGS } from './definitions.js';
export type {
  FlagApp,
  FlagDefinition,
  FlagName,
  FlagType,
} from './definitions.js';

export {
  flagByKey,
  flagCatalog,
  isEnabled,
  isEnabledForEnv,
} from './evaluate.js';
export type { FlagStates } from './evaluate.js';
