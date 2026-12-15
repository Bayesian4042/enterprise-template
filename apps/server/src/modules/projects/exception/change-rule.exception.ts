import { DomainError } from '@/shared/exception/domain.exception.js';

export class ChangeRuleError extends DomainError {}

export class StaleProposalError extends DomainError {
  constructor() {
    super(
      'This change was updated by someone else. Review the latest comparison.',
    );
  }
}

export class InvalidMarginTargetError extends ChangeRuleError {
  constructor() {
    super('A target margin must be below 100%');
  }
}

export class ChangeClosedError extends ChangeRuleError {
  constructor() {
    super('This change already has a decision');
  }
}

export class OptionUnavailableError extends ChangeRuleError {
  constructor(reason: string) {
    super(reason);
  }
}

export class NotAnApproverError extends ChangeRuleError {
  constructor() {
    super('Your role is not one of the approvers this proposal still needs');
  }
}

export class ReasonRequiredError extends ChangeRuleError {
  constructor() {
    super('Give a reason when you reject a proposal');
  }
}

export class NothingToSubmitError extends ChangeRuleError {
  constructor() {
    super('Choose an option before asking for approval');
  }
}
