import { DomainError } from '@/shared/exception/domain.exception.js';

export class InvalidUserNameError extends DomainError {
  constructor() {
    super('Enter a name up to 80 characters');
  }
}
