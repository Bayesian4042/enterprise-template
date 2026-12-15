// The Heizen delivery stages, in order. Becomes workspace configuration later;
// until then every project resolves its stage against this list.
export interface Stage {
  key: string;
  label: string;
}

export const DEFAULT_STAGES: readonly Stage[] = [
  { key: 'sales', label: 'Sales' },
  { key: 'pre_sales', label: 'Pre-sales' },
  { key: 'contracting', label: 'Contracting' },
  { key: 'mobilisation', label: 'Mobilisation' },
  { key: 'discovery', label: 'Discovery & plan' },
  { key: 'execution', label: 'Execution' },
  { key: 'release', label: 'Release' },
  { key: 'closure', label: 'Value & closure' },
];

export interface StagePosition extends Stage {
  index: number;
  total: number;
}

const firstWord = (value: string) =>
  value
    .toLowerCase()
    .split(/[^a-z]+/)
    .find(Boolean) ?? '';

// Matches a stored stage name ("Discovery & Planning") or key ("discovery").
export function stageOf(
  name: string,
  stages: readonly Stage[] = DEFAULT_STAGES,
): StagePosition {
  const word = firstWord(name.replace('_', ' '));
  const index = stages.findIndex(
    (stage) =>
      stage.key === name ||
      firstWord(stage.key.replace('_', ' ')) === word ||
      firstWord(stage.label) === word,
  );
  const stage = stages[index];

  return stage
    ? { ...stage, index: index + 1, total: stages.length }
    : { key: name, label: name, index: 0, total: stages.length };
}
