import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CAPABILITIES } from '@/modules/projects/domain/person.js';
import { OPTION_KEYS } from '@/modules/projects/domain/scenarios.js';

const money = (description: string) =>
  z
    .number()
    .int()
    .nullable()
    .meta({
      description: `${description} in paise. Null when the viewer may not see internal finances.`,
    });

const isoDate = z.string().meta({ description: 'Calendar date, YYYY-MM-DD.' });

export const PersonRefSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string().meta({ description: 'Stable role key.' }),
  roleLabel: z.string().meta({ description: 'Current workspace label.' }),
});

export const OutcomeSchema = z.object({
  hours: z.number().int(),
  costPaise: money('Forecast cost'),
  contractPaise: z
    .number()
    .int()
    .meta({ description: 'Contract value in paise.' }),
  profitPaise: money('Gross profit'),
  marginBp: z.number().int().nullable().meta({
    description:
      'Gross margin in basis points. Null without revenue or access.',
  }),
  finishDate: isoDate,
});

export const ScenarioSchema = z.object({
  key: z.enum(OPTION_KEYS),
  title: z.string(),
  summary: z.string(),
  outcome: OutcomeSchema,
  feasible: z.boolean(),
  blockers: z.array(z.string()),
  conditions: z.array(z.string()),
  deferredPackages: z.array(z.string()),
  extraWorkingDays: z.number().int(),
  approvers: z
    .array(z.string())
    .meta({ description: 'Role labels whose approval this option needs.' }),
});

export const ComparisonSchema = z.object({
  original: OutcomeSchema,
  scenarios: z.array(ScenarioSchema),
  recommended: z.enum(OPTION_KEYS).nullable(),
  headline: z.string(),
  consequence: z.string(),
  assumptions: z.array(z.string()),
  internalAssumptions: z
    .array(z.string())
    .meta({ description: 'Rates and targets. Empty for client viewers.' }),
});

const MilestoneSchema = z.object({
  id: z.string(),
  title: z.string(),
  dueDate: isoDate,
  owner: PersonRefSchema,
  evidence: z.string(),
  done: z.boolean(),
});

const NextStepSchema = z.object({
  kind: z.enum(['decision', 'milestone', 'none']),
  label: z
    .string()
    .meta({ description: 'Short form for lists, e.g. "CR-014 decision".' }),
  dueDate: isoDate.nullable(),
  headline: z.string(),
  consequence: z.string(),
  changeId: z.string().nullable(),
  milestone: MilestoneSchema.nullable(),
});

export const ProjectSummarySchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  accountId: z.string(),
  clientName: z.string(),
  stage: z.string(),
  stagePosition: z.object({
    key: z.string(),
    label: z.string(),
    index: z
      .number()
      .int()
      .meta({ description: '1-based position; 0 when the stage is unknown.' }),
    total: z.number().int(),
  }),
  lead: PersonRefSchema,
  team: z.array(PersonRefSchema).meta({
    description: 'Everyone carrying work on the project, lead first.',
  }),
  mine: z
    .boolean()
    .meta({ description: 'The viewer leads or owns work on this project.' }),
  marginBp: z.number().int().nullable().meta({
    description:
      'Current baseline margin in basis points. Null for client viewers.',
  }),
  targetMarginBp: z.number().int().nullable(),
  finishDate: isoDate,
  baselineVersion: z.number().int(),
  progressPercent: z.number().int(),
  openChanges: z
    .number()
    .int()
    .meta({ description: 'Change requests without a final decision.' }),
  health: z.enum(['blocked', 'at_risk', 'on_track', 'no_update']),
  healthReason: z.string(),
  next: NextStepSchema,
});

export class ProjectSummaryDto extends createZodDto(ProjectSummarySchema) {}

export class ProjectDto extends createZodDto(
  ProjectSummarySchema.extend({
    viewer: z.object({
      name: z.string(),
      role: z.string(),
      roleLabel: z.string(),
      side: z.enum(['internal', 'client']),
      capabilities: z.array(z.enum(CAPABILITIES)),
    }),
    baseline: OutcomeSchema.extend({
      version: z.number().int(),
      reason: z.string(),
      createdAt: z.string(),
    }),
    gates: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        unit: z.string(),
        total: z.number().int(),
        passed: z.number().int(),
        sourceVersion: z.string(),
        syncedAt: z.string(),
        owner: PersonRefSchema,
        exceptions: z.array(
          z.object({
            label: z.string(),
            count: z.number().int(),
            owner: PersonRefSchema,
          }),
        ),
      }),
    ),
    milestones: z.array(MilestoneSchema),
    workPackages: z.array(
      z.object({
        id: z.string(),
        code: z.string(),
        title: z.string(),
        deliverable: z.string(),
        hours: z.number().int(),
        hoursSpent: z.number().int(),
        status: z.enum(['not_started', 'in_progress', 'done']),
        optional: z.boolean(),
        phase: z.number().int(),
        owner: PersonRefSchema.nullable(),
      }),
    ),
    changes: z.array(
      z.object({
        id: z.string(),
        code: z.string(),
        title: z.string(),
        state: z.enum([
          'open',
          'proposed',
          'in_approval',
          'approved',
          'rejected',
        ]),
      }),
    ),
  }),
) {}

export class ChangeDto extends createZodDto(
  z.object({
    id: z.string(),
    code: z.string(),
    title: z.string(),
    request: z.string(),
    rationale: z.string(),
    source: z.string(),
    requester: PersonRefSchema,
    estimator: PersonRefSchema,
    extraHours: z.number().int(),
    scopeClause: z.string(),
    classification: z.string(),
    createdAt: z.string(),
    state: z.enum(['open', 'proposed', 'in_approval', 'approved', 'rejected']),
    proposedOption: z.enum(OPTION_KEYS).nullable(),
    proposalVersion: z.number().int(),
    stale: z.boolean().meta({
      description: 'The baseline moved after this proposal was frozen.',
    }),
    comparison: ComparisonSchema,
    approvals: z.array(
      z.object({
        step: z.enum(['internal', 'client']),
        label: z.string().meta({
          description:
            'Who decides: the recorded role label once decided, otherwise the roles that may.',
        }),
        personName: z.string().nullable(),
        decision: z.enum(['approve', 'reject', 'pending']),
        reason: z.string().nullable(),
        decidedAt: z.string().nullable(),
      }),
    ),
    events: z.array(
      z.object({
        personName: z.string(),
        action: z.string(),
        detail: z.string(),
        proposalVersion: z.number().int(),
        createdAt: z.string(),
      }),
    ),
    viewer: z.object({
      role: z.string(),
      roleLabel: z.string(),
      canPropose: z.boolean(),
      canDecide: z.boolean(),
    }),
    project: z.object({
      id: z.string(),
      code: z.string(),
      name: z.string(),
      accountId: z.string(),
      clientName: z.string(),
      lead: PersonRefSchema,
      stage: z.string(),
      baselineVersion: z.number().int(),
    }),
  }),
) {}

export class ProjectParamsDto extends createZodDto(
  z.object({ projectId: z.string().min(1) }),
) {}

export class ChangeParamsDto extends createZodDto(
  z.object({ projectId: z.string().min(1), changeId: z.string().min(1) }),
) {}

export class ProposeOptionDto extends createZodDto(
  z.object({
    option: z.enum(OPTION_KEYS),
    expectedVersion: z
      .number()
      .int()
      .min(0)
      .meta({ description: 'The proposal version the caller last saw.' }),
  }),
) {}

export class SubmitChangeDto extends createZodDto(
  z.object({ expectedVersion: z.number().int().min(0) }),
) {}

export class DecideChangeDto extends createZodDto(
  z.object({
    verdict: z.enum(['approve', 'reject']),
    reason: z.string().max(1_000).optional(),
    expectedVersion: z.number().int().min(0),
  }),
) {}

export const TeamMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  roleLabel: z.string(),
  side: z.enum(['internal', 'client']),
  you: z.boolean(),
  projects: z.array(
    z.object({ id: z.string(), name: z.string(), leads: z.boolean() }),
  ),
  openItems: z.number().int().meta({
    description: 'Open milestones and gate exceptions this person owns.',
  }),
  nextDue: isoDate.nullable(),
  joinedAt: isoDate,
});

export class TeamMemberDto extends createZodDto(TeamMemberSchema) {}

export const DealSchema = z.object({
  id: z.string(),
  name: z.string(),
  clientName: z.string(),
  stagePosition: z.object({
    key: z.string(),
    label: z.string(),
    index: z.number().int(),
    total: z.number().int(),
  }),
  expectedSignDate: isoDate,
  estimateHours: z.number().int(),
  pricePaise: z.number().int().nullable(),
  marginBp: z.number().int().nullable(),
  targetMarginBp: z.number().int().nullable(),
  solutionLead: z.string(),
  note: z.string(),
  source: z.string(),
  syncedAt: z.string(),
});

export class DealDto extends createZodDto(DealSchema) {}

const AccountSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  owner: PersonRefSchema.nullable(),
  activeProjects: z.number().int(),
  needAttention: z.number().int(),
  waitingOnClient: z.number().int(),
  marginBp: z.number().int().nullable().meta({
    description: 'Contract-weighted current margin. Null for client viewers.',
  }),
  targetMarginBp: z.number().int().nullable(),
  clientView: z
    .boolean()
    .meta({ description: 'The viewer belongs to this account.' }),
});

export class AccountSummaryDto extends createZodDto(AccountSummarySchema) {}

export class AccountDto extends createZodDto(
  AccountSummarySchema.extend({
    since: isoDate,
    clients: z.array(PersonRefSchema),
    delivery: z.array(
      z.object({ person: PersonRefSchema, projects: z.number().int() }),
    ),
    waiting: z.array(
      z.object({
        kind: z.enum(['decision', 'milestone']),
        title: z.string(),
        projectId: z.string(),
        projectName: z.string(),
        changeId: z.string().nullable(),
        who: z.string(),
        since: z.string().nullable(),
        dueDate: isoDate.nullable(),
      }),
    ),
    responseDays: z.number().nullable().meta({
      description:
        'Average days from asking the client to their decision. Null until they have decided something.',
    }),
    upcoming: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        dueDate: isoDate,
        owner: PersonRefSchema,
        projectId: z.string(),
        projectName: z.string(),
      }),
    ),
    projects: z.array(ProjectSummarySchema),
    commercial: z
      .object({
        soldPaise: z.number().int(),
        contractPaise: z.number().int(),
        marginBp: z.number().int().nullable(),
        targetMarginBp: z.number().int().nullable(),
        approvedChangePaise: z.number().int(),
      })
      .nullable()
      .meta({ description: 'Internal only. Null for client viewers.' }),
  }),
) {}

export class AccountParamsDto extends createZodDto(
  z.object({ accountId: z.string().min(1) }),
) {}
