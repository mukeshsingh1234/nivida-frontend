import { describe, expect, it } from 'vitest';

import { daysLeft, formatDateIST, formatINR, formatTimeIST } from './format';

describe('formatINR', () => {
  it('shows crore with two decimals', () => {
    expect(formatINR(24_000_000)).toBe('Rs 2.40 crore');
    expect(formatINR(10_000_000)).toBe('Rs 1.00 crore');
    expect(formatINR(1_234_567_890)).toBe('Rs 123.46 crore');
  });

  it('shows lakh without decimals when the value is whole', () => {
    expect(formatINR(8_500_000)).toBe('Rs 85 lakh');
    expect(formatINR(100_000)).toBe('Rs 1 lakh');
  });

  it('shows lakh with two decimals when needed', () => {
    expect(formatINR(8_550_000)).toBe('Rs 85.50 lakh');
    expect(formatINR(150_000)).toBe('Rs 1.50 lakh');
  });

  it('moves to crore when rounding reaches 100 lakh', () => {
    expect(formatINR(9_999_999)).toBe('Rs 1.00 crore');
  });

  it('uses Indian grouping below 1 lakh', () => {
    expect(formatINR(45_000)).toBe('Rs 45,000');
    expect(formatINR(0)).toBe('Rs 0');
    expect(formatINR(999.4)).toBe('Rs 999');
  });

  it('shows exact values with Indian grouping', () => {
    expect(formatINR(450_000, { exact: true })).toBe('Rs 4,50,000');
    expect(formatINR(24_000_000, { exact: true })).toBe('Rs 2,40,00,000');
    expect(formatINR(1500.5, { exact: true })).toBe('Rs 1,500.5');
  });

  it('keeps the sign of negative amounts', () => {
    expect(formatINR(-8_500_000)).toBe('-Rs 85 lakh');
  });

  it('rejects values that are not finite numbers', () => {
    expect(() => formatINR(Number.NaN)).toThrow(RangeError);
    expect(() => formatINR(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('formatDateIST', () => {
  it('converts UTC to IST with a lowercase am / pm', () => {
    expect(formatDateIST('2026-12-17T09:30:00Z')).toBe('17 Dec 2026, 3:00 pm');
    expect(formatDateIST('2026-12-17T00:00:00Z')).toBe('17 Dec 2026, 5:30 am');
  });

  it('moves to the next day when IST passes midnight', () => {
    expect(formatDateIST('2026-12-31T19:00:00Z')).toBe('1 Jan 2027, 12:30 am');
  });

  it('accepts a Date object', () => {
    expect(formatDateIST(new Date('2026-06-05T06:45:00Z'))).toBe('5 Jun 2026, 12:15 pm');
  });

  it('can leave out the time', () => {
    expect(formatDateIST('2026-12-17T09:30:00Z', { withTime: false })).toBe('17 Dec 2026');
  });

  it('rejects an invalid date', () => {
    expect(() => formatDateIST('not a date')).toThrow(RangeError);
  });
});

describe('formatTimeIST', () => {
  it('shows the IST time of day with a lowercase am / pm', () => {
    expect(formatTimeIST('2026-12-17T09:30:00Z')).toBe('3:00 pm');
    expect(formatTimeIST('2026-12-17T18:35:00Z')).toBe('12:05 am');
  });
});

describe('daysLeft', () => {
  // 20 Dec 2026, 10:00 am IST
  const now = new Date('2026-12-20T04:30:00Z');

  it('counts IST calendar days to the closing day', () => {
    expect(daysLeft('2026-12-22T09:30:00Z', now)).toEqual({ days: 2, closed: false });
    expect(daysLeft('2027-01-19T09:30:00Z', now)).toEqual({ days: 30, closed: false });
  });

  it('returns 0 for a tender that closes later today', () => {
    expect(daysLeft('2026-12-20T09:30:00Z', now)).toEqual({ days: 0, closed: false });
  });

  it('marks a tender closed once the closing time has passed, even on the same day', () => {
    expect(daysLeft('2026-12-20T03:30:00Z', now)).toEqual({ days: 0, closed: true });
    expect(daysLeft('2026-12-18T09:30:00Z', now)).toEqual({ days: -2, closed: true });
  });

  it('uses the IST date, not the UTC date', () => {
    // 21 Dec 2026, 1:00 am IST is still 20 Dec in UTC.
    expect(daysLeft('2026-12-20T19:30:00Z', now)).toEqual({ days: 1, closed: false });
  });

  it('uses the current time by default', () => {
    const tomorrow = new Date(Date.now() + 36 * 60 * 60 * 1000);
    expect(daysLeft(tomorrow).closed).toBe(false);
  });

  it('rejects an invalid date', () => {
    expect(() => daysLeft('soon', now)).toThrow(RangeError);
  });
});
