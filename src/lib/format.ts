/**
 * Value formatting from docs/design-system.md, section 1 (Voice and content).
 * Money: "Rs 2.40 crore", "Rs 85 lakh", "Rs 4,50,000" for exact values.
 * Dates and times in IST: "17 Dec 2026, 3:00 pm".
 * Never format these values inline in components; use these helpers.
 */

export const IST_TIME_ZONE = 'Asia/Kolkata';

const LAKH = 100_000;
const CRORE = 10_000_000;

const exactRupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export interface FormatINROptions {
  /** Exact value with Indian grouping ("Rs 4,50,000") instead of lakh / crore. */
  exact?: boolean;
}

/**
 * Formats rupees. By default amounts of 1 lakh or more use lakh or crore:
 * crore always with two decimals ("Rs 2.40 crore"), lakh with two decimals only when
 * needed ("Rs 85 lakh", "Rs 85.50 lakh"). Smaller amounts use Indian grouping.
 */
export function formatINR(value: number, { exact = false }: FormatINROptions = {}): string {
  if (!Number.isFinite(value)) throw new RangeError(`formatINR: not a finite number: ${value}`);

  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (exact) return `${sign}Rs ${exactRupees.format(abs)}`;

  // Round to 0.01 of the unit first, so 99,99,999 becomes "1.00 crore", not "100.00 lakh".
  const crores = Math.round(abs / (CRORE / 100)) / 100;
  if (crores >= 1) return `${sign}Rs ${crores.toFixed(2)} crore`;

  const lakhs = Math.round(abs / (LAKH / 100)) / 100;
  if (lakhs >= 1) {
    const text = Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(2);
    return `${sign}Rs ${text} lakh`;
  }

  return `${sign}Rs ${exactRupees.format(Math.round(abs))}`;
}

function toDate(value: string | Date): Date {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Invalid date: ${String(value)}`);
  return date;
}

const istDateTimeParts = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export interface FormatDateISTOptions {
  /** Add the time ("17 Dec 2026, 3:00 pm"). Default true. */
  withTime?: boolean;
}

/** Formats an ISO date-time (stored in UTC) in IST: "17 Dec 2026, 3:00 pm" or "17 Dec 2026". */
export function formatDateIST(
  value: string | Date,
  { withTime = true }: FormatDateISTOptions = {},
): string {
  const parts = istDateTimeParts.formatToParts(toDate(value));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  const date = `${get('day')} ${get('month')} ${get('year')}`;
  if (!withTime) return date;
  return `${date}, ${get('hour')}:${get('minute')} ${get('dayPeriod').toLowerCase()}`;
}

/** Time of day in IST: "3:00 pm". */
export function formatTimeIST(value: string | Date): string {
  const parts = istDateTimeParts.formatToParts(toDate(value));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${get('hour')}:${get('minute')} ${get('dayPeriod').toLowerCase()}`;
}

const istCalendarDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Days since 1970-01-01 of the IST calendar date of an instant. */
function istDayNumber(date: Date): number {
  const [year, month, day] = istCalendarDate.format(date).split('-').map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) / 86_400_000;
}

export interface DaysLeft {
  /** IST calendar days from today to the closing day: 0 = closes today, negative = a past day. */
  days: number;
  /** True once the closing time has passed. */
  closed: boolean;
}

/** Time left to bid, from closing_at, counted in IST calendar days. */
export function daysLeft(closingAt: string | Date, now: Date = new Date()): DaysLeft {
  const closing = toDate(closingAt);
  return {
    days: istDayNumber(closing) - istDayNumber(now),
    closed: closing.getTime() <= now.getTime(),
  };
}
