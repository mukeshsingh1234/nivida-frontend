import { cn } from '@/lib/cn';

import { iconProps, type LucideIcon } from '../shared/icon';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'locked';

export interface BadgeProps {
  tone?: BadgeTone;
  /** One or two words in sentence case: colour never carries the meaning alone. */
  children: string;
  /** Optional 12px icon before the text. */
  icon?: LucideIcon;
}

const TONE: Record<BadgeTone, string> = {
  neutral: 'border-border bg-surface text-ink-muted',
  info: 'border-transparent bg-primary-50 text-primary-600',
  success: 'border-transparent bg-success-bg text-success',
  warning: 'border-transparent bg-warning-bg text-warning',
  danger: 'border-transparent bg-danger-bg text-danger',
  locked: 'border-transparent bg-locked-bg text-locked',
};

/** A short fact about a tender or record. Never clickable; use a chip for choices. */
export function Badge({ tone = 'neutral', children, icon: IconSvg }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-1 text-label',
        TONE[tone],
      )}
    >
      {IconSvg && <IconSvg {...iconProps('sm')} aria-hidden="true" />}
      {children}
    </span>
  );
}
