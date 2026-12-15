import {
  approvalSteps,
  canPropose,
  stepFor,
  type StepRule,
} from '@/modules/projects/domain/change-request.entity.js';
import { marginBp } from '@/modules/projects/domain/money.js';
import {
  capabilitiesOf,
  seesFinancials,
  whoCan,
  type Person,
} from '@/modules/projects/domain/person.js';
import {
  comparisonFor,
  currentBaseline,
  healthOf,
  involves,
  nextStep,
  progressPercent,
  projectTeam,
  type ProjectSnapshot,
} from '@/modules/projects/domain/project.js';
import {
  outcomeOf,
  type Comparison,
  type Outcome,
} from '@/modules/projects/domain/scenarios.js';
import { stageOf } from '@/modules/projects/domain/stages.js';
import type { ChangeDetail } from '@/modules/projects/ports/project.repository.port.js';
import type {
  ChangeDto,
  ProjectDto,
  ProjectSummaryDto,
} from '@/modules/projects/services/dto/project.dto.js';

const CLIENT_HEADLINE =
  'A change to the agreed plan is waiting for your decision.';

export function toSummaryDto(
  project: ProjectSnapshot,
  viewer: Person,
): ProjectSummaryDto {
  return summaryOf(project, viewer);
}

function summaryOf(project: ProjectSnapshot, viewer: Person) {
  const baseline = currentBaseline(project);
  const internal = seesFinancials(viewer);
  const { health, reason } = healthOf(project);
  const step = nextStep(project);

  return {
    id: project.id,
    code: project.code,
    name: project.name,
    accountId: project.clientId,
    clientName: project.clientName,
    stage: project.stage,
    stagePosition: stageOf(project.stage),
    lead: project.lead,
    team: projectTeam(project),
    mine: involves(project, viewer.id),
    marginBp: internal
      ? marginBp(baseline.contractPaise, baseline.costPaise)
      : null,
    targetMarginBp: internal ? project.targetMarginBp : null,
    finishDate: baseline.finishDate,
    baselineVersion: baseline.version,
    progressPercent: progressPercent(project),
    openChanges: project.changes.filter(
      (change) => change.state !== 'approved' && change.state !== 'rejected',
    ).length,
    health,
    healthReason: reason,
    next: toNextStep(step, viewer, project),
  };
}

export function toProjectDto(
  project: ProjectSnapshot,
  viewer: Person,
): ProjectDto {
  const baseline = currentBaseline(project);
  const internal = seesFinancials(viewer);

  return {
    ...summaryOf(project, viewer),
    viewer: {
      name: viewer.name,
      role: viewer.role.key,
      roleLabel: viewer.role.label,
      side: viewer.side,
      capabilities: capabilitiesOf(viewer),
    },
    baseline: {
      ...redact(outcomeOf(baseline), internal),
      version: baseline.version,
      reason: baseline.reason,
      createdAt: baseline.createdAt.toISOString(),
    },
    gates: project.gates.map((gate) => ({
      ...gate,
      syncedAt: gate.syncedAt.toISOString(),
    })),
    milestones: project.milestones,
    workPackages: project.packages.map(({
      id,
      code,
      title,
      deliverable,
      hours,
      hoursSpent,
      status,
      optional,
      phase,
      owner,
    }) => ({
      id,
      code,
      title,
      deliverable,
      hours,
      hoursSpent,
      status,
      optional,
      phase,
      owner,
    })),
    changes: project.changes.map(({ id, code, title, state }) => ({
      id,
      code,
      title,
      state,
    })),
  };
}

export function toChangeDto(
  project: ProjectSnapshot,
  detail: ChangeDetail,
  viewer: Person,
): ChangeDto {
  const { change } = detail;
  const baseline = currentBaseline(project);
  const comparison = comparisonFor(project, detail);
  const internal = seesFinancials(viewer);
  const required = requiredSteps(comparison, change.proposedOption);
  const current = detail.approvals.filter(
    (item) => item.proposalVersion === change.proposalVersion,
  );
  const pending =
    change.state === 'in_approval'
      ? change.pendingSteps(required, current)
      : [];

  return {
    id: change.id,
    code: detail.code,
    title: detail.title,
    request: detail.request,
    rationale: detail.rationale,
    source: detail.source,
    requester: detail.requester,
    estimator: detail.estimator,
    extraHours: detail.extraHours,
    scopeClause: detail.scopeClause,
    classification: detail.classification,
    createdAt: detail.createdAt.toISOString(),
    state: change.state,
    proposedOption: change.proposedOption,
    proposalVersion: change.proposalVersion,
    stale:
      change.state === 'in_approval' &&
      change.baselineVersion !== baseline.version,
    comparison: {
      ...comparison,
      headline: internal ? comparison.headline : CLIENT_HEADLINE,
      internalAssumptions: internal ? comparison.internalAssumptions : [],
      original: redact(comparison.original, internal),
      scenarios: comparison.scenarios.map((scenario) => ({
        ...scenario,
        summary: internal ? scenario.summary : (scenario.conditions[0] ?? ''),
        outcome: redact(scenario.outcome, internal),
        approvers: approvalSteps(scenario, comparison.original).map((rule) =>
          whoCan(project.roles, rule.needs)),
      })),
    },
    approvals: required.map((rule) => {
      const decided = current.find((item) => item.step === rule.step);

      return {
        step: rule.step,
        label: decided?.roleLabel || whoCan(project.roles, rule.needs),
        personName: decided?.personName ?? null,
        decision: decided?.decision ?? 'pending',
        reason: decided?.reason ?? null,
        decidedAt: decided?.createdAt.toISOString() ?? null,
      };
    }),
    events: detail.events.map((event) => ({
      ...event,
      createdAt: event.createdAt.toISOString(),
    })),
    viewer: {
      role: viewer.role.key,
      roleLabel: viewer.role.label,
      canPropose: canPropose(viewer) && !change.isClosed,
      canDecide: stepFor(viewer, pending) !== null,
    },
    project: {
      id: project.id,
      code: project.code,
      name: project.name,
      accountId: project.clientId,
      clientName: project.clientName,
      lead: project.lead,
      stage: project.stage,
      baselineVersion: baseline.version,
    },
  };
}

export function requiredSteps(
  comparison: Comparison,
  option: string | null,
): StepRule[] {
  const scenario = comparison.scenarios.find((item) => item.key === option);

  return scenario ? approvalSteps(scenario, comparison.original) : [];
}

function toNextStep(
  step: ReturnType<typeof nextStep>,
  viewer: Person,
  project: ProjectSnapshot,
): ProjectSummaryDto['next'] {
  if (step.kind === 'decision') {
    const code =
      project.changes.find((change) => change.id === step.changeId)?.code ??
      'Change';

    return {
      kind: 'decision',
      label: `${code} decision`,
      dueDate: null,
      headline: seesFinancials(viewer) ? step.headline : CLIENT_HEADLINE,
      consequence: step.consequence,
      changeId: step.changeId,
      milestone: null,
    };
  }

  if (step.kind === 'milestone') {
    const { milestone } = step;

    return {
      kind: 'milestone',
      label: milestone.title,
      dueDate: milestone.dueDate,
      headline: milestone.title,
      consequence: milestone.evidence,
      changeId: null,
      milestone,
    };
  }

  return {
    kind: 'none',
    label: 'Nothing scheduled',
    dueDate: null,
    headline: 'Nothing needs a decision',
    consequence: 'Add a milestone to track the next commitment.',
    changeId: null,
    milestone: null,
  };
}

function redact(outcome: Outcome, internal: boolean) {
  return internal
    ? outcome
    : { ...outcome, costPaise: null, profitPaise: null, marginBp: null };
}
