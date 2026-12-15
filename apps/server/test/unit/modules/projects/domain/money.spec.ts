import {
  feeNeeded,
  formatRupees,
  marginBp,
} from '@/modules/projects/domain/money.js';
import {
  addWorkingDays,
  formatDate,
} from '@/modules/projects/domain/working-calendar.js';
import { InvalidMarginTargetError } from '@/modules/projects/exception/change-rule.exception.js';

describe('money', () => {
  it('returns no margin when there is no revenue', () => {
    expect(marginBp(0, 100)).toBeNull();
  });

  it('never asks for a negative fee', () => {
    expect(feeNeeded(100, 1_000, 3_000)).toBe(0);
  });

  it('rejects a margin target of 100% or more', () => {
    expect(() => feeNeeded(100, 0, 10_000)).toThrow(InvalidMarginTargetError);
  });

  it('abbreviates Indian currency', () => {
    expect(formatRupees(2_520_000_000)).toBe('₹2.52Cr');
    expect(formatRupees(25_200_000)).toBe('₹2.52L');
    expect(formatRupees(175_000)).toBe('₹1,750');
  });
});

describe('working calendar', () => {
  it('skips weekends', () => {
    expect(addWorkingDays('2027-03-12', 1)).toBe('2027-03-15');
  });

  it('formats dates the way people read them', () => {
    expect(formatDate('2027-03-12')).toBe('12 Mar 2027');
  });
});
