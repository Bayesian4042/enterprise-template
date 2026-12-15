import {
  costOf,
  feeNeeded,
  formatPercent,
  formatRupees,
  marginBp,
} from '@/modules/projects/domain/money.js';
import {
  addWorkingDays,
  formatShortDate,
  workingDaysFor,
  type IsoDate,
} from '@/modules/projects/domain/working-calendar.js';

export const OPTION_KEYS = ['absorb', 'fund', 'swap'] as const;

export type OptionKey = (typeof OPTION_KEYS)[number];

export interface Plan {
  hours: number;
  costPaise: number;
  contractPaise: number;
  finishDate: IsoDate;
}

export interface Outcome extends Plan {
  profitPaise: number;
  marginBp: number | null;
}

export interface CandidatePackage {
  code: string;
  title: string;
  hours: number;
  hoursSpent: number;
  status: 'not_started' | 'in_progress' | 'done';
  optional: boolean;
  phase: number;
  dependsOn: string[];
}

export interface OpenGate {
  name: string;
  open: number;
}

export interface ScenarioInput {
  clientName: string;
  baseline: Plan;
  extraHours: number;
  costRatePaise: number;
  hoursPerWeek: number;
  targetMarginBp: number;
  packages: CandidatePackage[];
  openGates: OpenGate[];
}

export interface Scenario {
  key: OptionKey;
  title: string;
  summary: string;
  outcome: Outcome;
  feasible: boolean;
  blockers: string[];
  conditions: string[];
  deferredPackages: string[];
  extraWorkingDays: number;
}

export interface Comparison {
  original: Outcome;
  scenarios: Scenario[];
  recommended: OptionKey | null;
  headline: string;
  consequence: string;
  assumptions: string[];
  internalAssumptions: string[];
}

export function compareOptions(input: ScenarioInput): Comparison {
  const original = outcomeOf(input.baseline);
  const scenarios = [absorb(input), fund(input), swap(input)];
  const recommended = recommend(scenarios, input);

  return {
    original,
    scenarios,
    recommended,
    headline: headlineFor(recommended, scenarios, input),
    consequence: consequenceFor(input),
    assumptions: assumptionsFor(input),
    internalAssumptions: [
      `Cost rate ${formatRupees(input.costRatePaise)} an hour`,
      `Target margin ${formatPercent(input.targetMarginBp)}`,
    ],
  };
}

export function outcomeOf(plan: Plan): Outcome {
  const { hours, costPaise, contractPaise, finishDate } = plan;

  return {
    hours,
    costPaise,
    contractPaise,
    finishDate,
    profitPaise: contractPaise - costPaise,
    marginBp: marginBp(contractPaise, costPaise),
  };
}

function absorb(input: ScenarioInput): Scenario {
  const { baseline, extraHours, costRatePaise } = input;
  const days = workingDaysFor(extraHours, input.hoursPerWeek);
  const outcome = outcomeOf({
    hours: baseline.hours + extraHours,
    costPaise: baseline.costPaise + costOf(extraHours, costRatePaise),
    contractPaise: baseline.contractPaise,
    finishDate: addWorkingDays(baseline.finishDate, days),
  });

  return {
    key: 'absorb',
    title: 'Absorb the change',
    summary: 'Heizen pays for the extra work. The fee stays the same.',
    outcome,
    feasible: true,
    blockers: [],
    conditions: [
      `${input.clientName} accepts the new finish date`,
      ...gateConditions(input),
    ],
    deferredPackages: [],
    extraWorkingDays: days,
  };
}

function fund(input: ScenarioInput): Scenario {
  const { baseline, extraHours, costRatePaise, targetMarginBp } = input;
  const days = workingDaysFor(extraHours, input.hoursPerWeek);
  const costPaise = baseline.costPaise + costOf(extraHours, costRatePaise);
  const fee = feeNeeded(costPaise, baseline.contractPaise, targetMarginBp);
  const outcome = outcomeOf({
    hours: baseline.hours + extraHours,
    costPaise,
    contractPaise: baseline.contractPaise + fee,
    finishDate: addWorkingDays(baseline.finishDate, days),
  });

  return {
    key: 'fund',
    title: `${input.clientName} funds the change`,
    summary: `A change order of ${formatRupees(fee)} keeps the ${formatPercent(targetMarginBp)} margin.`,
    outcome,
    feasible: true,
    blockers: [],
    conditions: [
      `${input.clientName} signs a change order for ${formatRupees(fee)}`,
      `${input.clientName} accepts the new finish date`,
      ...gateConditions(input),
    ],
    deferredPackages: [],
    extraWorkingDays: days,
  };
}

function swap(input: ScenarioInput): Scenario {
  const { baseline, extraHours, costRatePaise } = input;
  const { picked, blockers } = pickSwap(input);
  const avoidedHours = picked.reduce((sum, item) => sum + remaining(item), 0);
  const netHours = extraHours - avoidedHours;
  const days = netHours > 0 ? workingDaysFor(netHours, input.hoursPerWeek) : 0;
  const titles = picked.map((item) => item.title.toLowerCase()).join(' and ');
  const outcome = outcomeOf({
    hours: baseline.hours + netHours,
    costPaise: baseline.costPaise + costOf(netHours, costRatePaise),
    contractPaise: baseline.contractPaise,
    finishDate: addWorkingDays(baseline.finishDate, days),
  });
  const feasible = blockers.length === 0;

  return {
    key: 'swap',
    title: 'Swap scope',
    summary: feasible
      ? `Move ${titles} to Phase 2 to make room.`
      : 'No unstarted optional work can make room.',
    outcome,
    feasible,
    blockers,
    conditions: feasible
      ? [
          `${input.clientName} agrees to move ${titles} to Phase 2`,
          ...gateConditions(input),
        ]
      : [],
    deferredPackages: picked.map((item) => item.code),
    extraWorkingDays: days,
  };
}

function pickSwap(input: ScenarioInput): {
  picked: CandidatePackage[];
  blockers: string[];
} {
  const current = input.packages.filter((item) => item.phase === 1);
  const isNeeded = (code: string) =>
    current.some((item) => item.dependsOn.includes(code));
  const candidates = current
    .filter((item) => item.optional && item.status === 'not_started')
    .filter((item) => !isNeeded(item.code))
    .sort((a, b) => remaining(b) - remaining(a));
  const picked: CandidatePackage[] = [];
  let avoided = 0;

  for (const item of candidates) {
    if (avoided >= input.extraHours) {
      break;
    }

    picked.push(item);
    avoided += remaining(item);
  }

  if (picked.length === 0) {
    return {
      picked,
      blockers: [
        'No optional work package is unstarted and free of dependants.',
      ],
    };
  }

  if (avoided < input.extraHours) {
    return {
      picked,
      blockers: [
        `Unstarted optional work frees ${avoided} h, but the change needs ${input.extraHours} h.`,
      ],
    };
  }

  return { picked, blockers: [] };
}

function recommend(
  scenarios: Scenario[],
  input: ScenarioInput,
): OptionKey | null {
  const keepsPromise = (scenario: Scenario) =>
    scenario.feasible &&
    scenario.outcome.finishDate <= input.baseline.finishDate &&
    (scenario.outcome.marginBp ?? 0) >= input.targetMarginBp;
  const keepsMargin = (scenario: Scenario) =>
    scenario.feasible &&
    (scenario.outcome.marginBp ?? 0) >= input.targetMarginBp;

  return (
    scenarios.find(keepsPromise)?.key ??
    scenarios.find(keepsMargin)?.key ??
    null
  );
}

function headlineFor(
  recommended: OptionKey | null,
  scenarios: Scenario[],
  input: ScenarioInput,
): string {
  const finish = formatShortDate(input.baseline.finishDate);
  const margin = formatPercent(input.targetMarginBp);
  const chosen = scenarios.find((scenario) => scenario.key === recommended);

  if (!chosen) {
    return `No option keeps ${finish} and ${margin} margin. Choose which to give up.`;
  }

  if (chosen.key === 'swap') {
    return `You can keep ${finish} and ${margin} margin if ${chosen.conditions[0]}.`;
  }

  return `You can keep ${margin} margin if ${chosen.conditions[0]}. Finish moves to ${formatShortDate(chosen.outcome.finishDate)}.`;
}

function consequenceFor(input: ScenarioInput): string {
  const days = workingDaysFor(input.extraHours, input.hoursPerWeek);
  const gates = input.openGates
    .filter((gate) => gate.open > 0)
    .map((gate) => `${gate.name} still has ${gate.open} exceptions to clear.`);

  return [`Keeping all scope needs ${days} more working days.`, ...gates].join(
    ' ',
  );
}

function gateConditions(input: ScenarioInput): string[] {
  return input.openGates
    .filter((gate) => gate.open > 0)
    .map((gate) => `${gate.name} clears its ${gate.open} open exceptions`);
}

function assumptionsFor(input: ScenarioInput): string[] {
  return [
    `${input.hoursPerWeek} productive hours a week, Monday to Friday, no holidays`,
    `${input.extraHours} extra hours run as sequential critical work`,
    'Only unstarted optional work can be swapped. Hours already spent stay counted.',
  ];
}

function remaining(item: CandidatePackage): number {
  return Math.max(0, item.hours - item.hoursSpent);
}
