import type { ReactNode } from 'react';

import { Icon } from '@/components/atoms/Icon';
import type { LucideIcon } from '@/components/atoms/shared/icon';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  /** Why it is empty and what to do next; for a load error, the backend error.message. */
  children: ReactNode;
  /** One action, such as a Button or a Link. */
  action?: ReactNode;
  /** A list that could not be loaded: the icon turns danger. */
  error?: boolean;
}

/** What to show when a list is empty or could not be loaded (design-system.md, EmptyState). */
export function EmptyState({ icon, title, children, action, error = false }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <span className={cn(error ? 'text-danger' : 'text-primary-500')}>
        <Icon icon={icon} size="lg" />
      </span>
      <h2 className="text-h3 text-ink">{title}</h2>
      <p className="max-w-sm text-body text-ink-muted">{children}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
