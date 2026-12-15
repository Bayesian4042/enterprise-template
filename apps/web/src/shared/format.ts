const PAISE_PER_RUPEE = 100;
const LAKH = 100_000;
const CRORE = 10_000_000;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const shortDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const monthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function rupees(paise: number): { short: string; full: string } {
  const value = paise / PAISE_PER_RUPEE;
  const sign = value < 0 ? '−' : '';
  const absolute = Math.abs(value);
  const full = `${sign}₹${absolute.toLocaleString('en-IN')}`;

  if (absolute >= CRORE) {
    return { short: `${sign}₹${trim(absolute / CRORE)}Cr`, full };
  }

  if (absolute >= LAKH) {
    return { short: `${sign}₹${trim(absolute / LAKH)}L`, full };
  }

  return { short: full, full };
}

export function signedRupees(paise: number): string {
  if (paise === 0) {
    return 'No change';
  }

  const { short } = rupees(Math.abs(paise));

  return `${paise > 0 ? '+' : '−'}${short}`;
}

export function percent(bp: number): string {
  return `${trim(bp / 100)}%`;
}

export function signedPoints(bp: number): string {
  if (bp === 0) {
    return 'No change';
  }

  return `${bp > 0 ? '+' : '−'}${trim(Math.abs(bp) / 100)} pts`;
}

export function hours(value: number): string {
  return `${value.toLocaleString('en-IN')} h`;
}

export function signedHours(value: number): string {
  if (value === 0) {
    return 'No change';
  }

  return `${value > 0 ? '+' : '−'}${Math.abs(value).toLocaleString('en-IN')} h`;
}

export function date(iso: string): string {
  return dateFormat.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function shortDate(iso: string): string {
  return shortDateFormat.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function monthYear(iso: string): string {
  return monthFormat.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

export function dateTime(iso: string): string {
  return timeFormat.format(new Date(iso));
}

export function count(value: number): string {
  return value.toLocaleString('en-IN');
}

function trim(value: number): string {
  return Number(value.toFixed(2)).toString();
}
