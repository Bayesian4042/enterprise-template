import type {
  CandidatePackage,
  ScenarioInput,
} from '@/modules/projects/domain/scenarios.js';

const RATE_PAISE = 175_000;
const LAKH_PAISE = 10_000_000;

function workPackage(
  code: string,
  title: string,
  hours: number,
  extra: Partial<CandidatePackage> = {},
): CandidatePackage {
  return {
    code,
    title,
    hours,
    hoursSpent: 0,
    status: 'not_started',
    optional: false,
    phase: 1,
    dependsOn: [],
    ...extra,
  };
}

export const compassPackages: CandidatePackage[] = [
  workPackage('WP-01', 'Catalogue profile', 120, {
    status: 'done',
    hoursSpent: 120,
  }),
  workPackage('WP-02', 'Validation rules', 180, {
    status: 'done',
    hoursSpent: 180,
  }),
  workPackage('WP-03', 'Hierarchy mapping', 240, {
    status: 'in_progress',
    hoursSpent: 150,
    dependsOn: ['WP-02'],
  }),
  workPackage('WP-04', 'Review workflow', 160, { dependsOn: ['WP-03'] }),
  workPackage('WP-05', 'Publication', 140, { dependsOn: ['WP-04'] }),
  workPackage('WP-06', 'Pilot and handover', 120, { dependsOn: ['WP-05'] }),
  workPackage('WP-09', 'Optional analytics', 240, { optional: true }),
];

export function compassInput(
  overrides: Partial<ScenarioInput> = {},
): ScenarioInput {
  return {
    clientName: 'Compass',
    baseline: {
      hours: 1_200,
      costPaise: 21 * LAKH_PAISE,
      contractPaise: 30 * LAKH_PAISE,
      finishDate: '2027-03-12',
    },
    extraHours: 240,
    costRatePaise: RATE_PAISE,
    hoursPerWeek: 120,
    targetMarginBp: 3_000,
    packages: compassPackages,
    openGates: [{ name: 'Catalogue readiness', open: 190 }],
    ...overrides,
  };
}

export { LAKH_PAISE };
