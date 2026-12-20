import { Clock, X } from 'lucide-react';

import { Icon } from '@/components/atoms/Icon';
import { cn } from '@/lib/cn';
import { daysLeft, formatTimeIST } from '@/lib/format';

export interface DaysLeftProps {
  /** closing_at from the API (ISO date-time). */
  closingAt: string;
  /** The current time; only for tests and previews. */
  now?: Date;
}

/** Days 3 or fewer use the warning tone (design-system.md, DaysLeft). */
const SOON_DAYS = 3;

function describe(closingAt: string, now: Date): { text: string; tone: string; closed: boolean } {
  const { days, closed } = daysLeft(closingAt, now);
  if (closed) return { text: 'Closed', tone: 'text-danger', closed };
  const tone = days <= SOON_DAYS ? 'text-warning' : 'text-ink-muted';
  if (days === 0) return { text: `Closes today ${formatTimeIST(closingAt)}`, tone, closed };
  if (days === 1) return { text: 'Closes tomorrow', tone, closed };
  return { text: `Closes in ${days} days`, tone, closed };
}

/** Clock icon + the time left to bid, worked out from closing_at in IST. Always words. */
export function DaysLeft({ closingAt, now = new Date() }: DaysLeftProps) {
  const { text, tone, closed } = describe(closingAt, now);
  return (
    <span className={cn('inline-flex items-center gap-1 text-body-sm', tone)}>
      <Icon icon={closed ? X : Clock} size="sm" />
      <time dateTime={closingAt}>{text}</time>
    </span>
  );
}
