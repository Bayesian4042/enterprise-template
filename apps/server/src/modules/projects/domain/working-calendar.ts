export type IsoDate = string;

const WORKING_DAYS_PER_WEEK = 5;
const MS_PER_DAY = 86_400_000;
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function workingDaysFor(hours: number, hoursPerWeek: number): number {
  return Math.ceil((hours * WORKING_DAYS_PER_WEEK) / hoursPerWeek);
}

export function addWorkingDays(from: IsoDate, days: number): IsoDate {
  let date = parse(from);
  let remaining = days;

  while (remaining > 0) {
    date = new Date(date.getTime() + MS_PER_DAY);

    if (isWorkingDay(date)) {
      remaining -= 1;
    }
  }

  return toIsoDate(date);
}

export function workingDaysBetween(from: IsoDate, to: IsoDate): number {
  const sign = to >= from ? 1 : -1;
  const [start, end] = sign > 0 ? [from, to] : [to, from];
  let date = parse(start);
  let count = 0;

  while (toIsoDate(date) < end) {
    date = new Date(date.getTime() + MS_PER_DAY);

    if (isWorkingDay(date)) {
      count += 1;
    }
  }

  return sign * count;
}

export function toIsoDate(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function formatDate(value: IsoDate): string {
  const date = parse(value);

  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatShortDate(value: IsoDate): string {
  const date = parse(value);

  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

function parse(value: IsoDate): Date {
  return new Date(`${value}T00:00:00Z`);
}

function isWorkingDay(date: Date): boolean {
  const day = date.getUTCDay();

  return day !== 0 && day !== 6;
}
