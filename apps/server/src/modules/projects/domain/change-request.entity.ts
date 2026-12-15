import {
  can,
  type Capability,
  type Person,
} from '@/modules/projects/domain/person.js';
import type {
  Comparison,
  OptionKey,
  Outcome,
  Scenario,
} from '@/modules/projects/domain/scenarios.js';
import {
  ChangeClosedError,
  NotAnApproverError,
  NothingToSubmitError,
  OptionUnavailableError,
  ReasonRequiredError,
  StaleProposalError,
} from '@/modules/projects/exception/change-rule.exception.js';

export type ChangeState =
  'open' | 'proposed' | 'in_approval' | 'approved' | 'rejected';

export type Verdict = 'approve' | 'reject';

// One internal sign-off and one client consent. Saving a proposal never
// counts as client consent.
export type ApprovalStep = 'internal' | 'client';

export interface StepRule {
  step: ApprovalStep;
  needs: Capability;
}

export interface ApprovalRecord {
  step: ApprovalStep;
  // The approver's role label when they decided; later renames never rewrite it.
  roleLabel: string;
  personId: string;
  decision: Verdict;
  reason: string | null;
  proposalVersion: number;
  createdAt: Date;
}

export function approvalSteps(
  scenario: Scenario,
  original: Outcome,
): StepRule[] {
  const moneyMoves =
    scenario.outcome.costPaise !== original.costPaise ||
    scenario.outcome.contractPaise !== original.contractPaise;

  return [
    {
      step: 'internal',
      needs: moneyMoves ? 'approve_money' : 'approve_commercial',
    },
    { step: 'client', needs: 'client_consent' },
  ];
}

export function canPropose(person: Person): boolean {
  return can(person, 'propose_change');
}

// The pending step this person may decide, if any.
export function stepFor(
  person: Person,
  pending: StepRule[],
): ApprovalStep | null {
  return pending.find((rule) => can(person, rule.needs))?.step ?? null;
}

export class ChangeRequest {
  constructor(
    readonly id: string,
    readonly projectId: string,
    readonly state: ChangeState,
    readonly proposedOption: OptionKey | null,
    readonly proposalVersion: number,
    readonly baselineVersion: number | null,
  ) {}

  get isClosed(): boolean {
    return this.state === 'approved' || this.state === 'rejected';
  }

  propose(
    option: OptionKey,
    expectedVersion: number,
    comparison: Comparison,
  ): ChangeRequest {
    this.ensureCurrent(expectedVersion);

    const scenario = comparison.scenarios.find((item) => item.key === option);

    if (!scenario?.feasible) {
      throw new OptionUnavailableError(
        scenario?.blockers[0] ?? 'This option is not available',
      );
    }

    return this.with({
      state: 'proposed',
      proposedOption: option,
      proposalVersion: this.proposalVersion + 1,
      baselineVersion: null,
    });
  }

  submit(expectedVersion: number, baselineVersion: number): ChangeRequest {
    this.ensureCurrent(expectedVersion);

    if (this.state !== 'proposed' || !this.proposedOption) {
      throw new NothingToSubmitError();
    }

    return this.with({ state: 'in_approval', baselineVersion });
  }

  decide(input: {
    person: Person;
    verdict: Verdict;
    reason: string | null;
    expectedVersion: number;
    currentBaselineVersion: number;
    required: StepRule[];
    approvals: ApprovalRecord[];
  }): { change: ChangeRequest; step: ApprovalStep } {
    this.ensureCurrent(input.expectedVersion);

    if (this.state !== 'in_approval') {
      throw new NothingToSubmitError();
    }

    if (this.baselineVersion !== input.currentBaselineVersion) {
      throw new StaleProposalError();
    }

    const pending = this.pendingSteps(input.required, input.approvals);
    const step = stepFor(input.person, pending);

    if (!step) {
      throw new NotAnApproverError();
    }

    if (input.verdict === 'reject') {
      if (!input.reason?.trim()) {
        throw new ReasonRequiredError();
      }

      return { change: this.with({ state: 'rejected' }), step };
    }

    const stillPending = pending.filter((rule) => rule.step !== step);

    return {
      change:
        stillPending.length === 0 ? this.with({ state: 'approved' }) : this,
      step,
    };
  }

  pendingSteps(required: StepRule[], approvals: ApprovalRecord[]): StepRule[] {
    const decided = new Set(
      approvals
        .filter((item) => item.proposalVersion === this.proposalVersion)
        .map((item) => item.step),
    );

    return required.filter((rule) => !decided.has(rule.step));
  }

  private ensureCurrent(expectedVersion: number) {
    if (this.isClosed) {
      throw new ChangeClosedError();
    }

    if (expectedVersion !== this.proposalVersion) {
      throw new StaleProposalError();
    }
  }

  private with(
    changes: Partial<
      Pick<
        ChangeRequest,
        'state' | 'proposedOption' | 'proposalVersion' | 'baselineVersion'
      >
    >,
  ): ChangeRequest {
    return new ChangeRequest(
      this.id,
      this.projectId,
      changes.state ?? this.state,
      changes.proposedOption === undefined
        ? this.proposedOption
        : changes.proposedOption,
      changes.proposalVersion ?? this.proposalVersion,
      changes.baselineVersion === undefined
        ? this.baselineVersion
        : changes.baselineVersion,
    );
  }
}
