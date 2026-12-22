import { CircleAlert, CircleCheck, LayoutTemplate, Pause, ShieldAlert } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/atoms/Badge';
import type { LucideIcon } from '@/components/atoms/shared/icon';

export type SourceStatus = 'active' | 'paused';
export type RunStatus = 'ok' | 'failed' | 'blocked' | 'layout_changed';

export type StatusBadgeProps =
  | { kind: 'source'; status: SourceStatus }
  /** null: the source has not run yet. */
  | { kind: 'run'; status: RunStatus | null };

interface Look {
  tone: BadgeTone;
  icon?: LucideIcon;
  text: string;
}

const SOURCE: Record<SourceStatus, Look> = {
  active: { tone: 'success', icon: CircleCheck, text: 'Active' },
  paused: { tone: 'neutral', icon: Pause, text: 'Paused' },
};

const RUN: Record<RunStatus, Look> = {
  ok: { tone: 'success', icon: CircleCheck, text: 'Succeeded' },
  failed: { tone: 'danger', icon: CircleAlert, text: 'Failed' },
  blocked: { tone: 'danger', icon: ShieldAlert, text: 'Blocked' },
  layout_changed: { tone: 'warning', icon: LayoutTemplate, text: 'Layout changed' },
};

const NEVER_RUN: Look = { tone: 'neutral', text: 'Never run' };

/** The same status always looks the same: tone, icon and word (design-system.md, StatusBadge). */
export function StatusBadge(props: StatusBadgeProps) {
  const look =
    props.kind === 'source'
      ? SOURCE[props.status]
      : props.status === null
        ? NEVER_RUN
        : RUN[props.status];
  return (
    <Badge tone={look.tone} icon={look.icon}>
      {look.text}
    </Badge>
  );
}
