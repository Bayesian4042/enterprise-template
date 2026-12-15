import { InvalidMarginTargetError } from '@/modules/projects/exception/change-rule.exception.js';

export const BASIS_POINTS = 10_000;

const PAISE_PER_RUPEE = 100;
const LAKH = 100_000;
const CRORE = 10_000_000;

export function costOf(hours: number, ratePaise: number): number {
  return hours * ratePaise;
}

export function marginBp(
  contractPaise: number,
  costPaise: number,
): number | null {
  if (contractPaise <= 0) {
    return null;
  }

  return Math.round(
    ((contractPaise - costPaise) * BASIS_POINTS) / contractPaise,
  );
}

export function feeNeeded(
  costPaise: number,
  contractPaise: number,
  targetMarginBp: number,
): number {
  if (targetMarginBp >= BASIS_POINTS) {
    throw new InvalidMarginTargetError();
  }

  const required = Math.ceil(
    (costPaise * BASIS_POINTS) / (BASIS_POINTS - targetMarginBp),
  );

  return Math.max(0, required - contractPaise);
}

export function formatRupees(paise: number): string {
  const rupees = paise / PAISE_PER_RUPEE;
  const sign = rupees < 0 ? '−' : '';
  const value = Math.abs(rupees);

  if (value >= CRORE) {
    return `${sign}₹${trim(value / CRORE)}Cr`;
  }

  if (value >= LAKH) {
    return `${sign}₹${trim(value / LAKH)}L`;
  }

  return `${sign}₹${value.toLocaleString('en-IN')}`;
}

export function formatPercent(bp: number): string {
  return `${trim(bp / 100)}%`;
}

function trim(value: number): string {
  return Number(value.toFixed(2)).toString();
}
