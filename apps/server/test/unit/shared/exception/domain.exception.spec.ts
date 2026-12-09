import { DomainError } from '@/shared/exception/domain.exception.js';

class OrderClosedError extends DomainError {}

describe('DomainError', () => {
  it('keeps the subclass name', () => {
    const error = new OrderClosedError('Order is closed');

    expect(error).toBeInstanceOf(DomainError);
    expect(error.name).toBe('OrderClosedError');
    expect(error.message).toBe('Order is closed');
  });
});
