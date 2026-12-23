import { Check } from 'lucide-react';

import { Icon } from '@/components/atoms/Icon';
import { cn } from '@/lib/cn';

export interface StepProgressProps {
  /** Short names of the steps, in order. */
  steps: string[];
  /** Index of the step on screen, from 0. */
  current: number;
}

/** Where the user is in a short wizard (design-system.md, StepProgress). */
export function StepProgress({ steps, current }: StepProgressProps) {
  return (
    <nav aria-label="Progress" className="flex flex-col gap-2">
      <p className="text-body-sm text-ink-muted">
        Step {current + 1} of {steps.length}
      </p>
      <ol className="flex flex-wrap gap-x-6 gap-y-2">
        {steps.map((step, index) => {
          const done = index < current;
          return (
            <li
              key={step}
              aria-current={index === current ? 'step' : undefined}
              className={cn(
                'flex items-center gap-1 text-label',
                index === current ? 'text-primary-600' : 'text-ink-muted',
              )}
            >
              {done ? <Icon icon={Check} /> : <span className="nv-num">{index + 1}.</span>}
              {step}
              {done ? <span className="sr-only">(done)</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
