import { Check } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

import { cn } from '@/lib/cn';

import { iconProps } from '../shared/icon';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'className' | 'style' | 'type'
> {
  /** The visible label; the whole label is clickable. */
  label: ReactNode;
  /** Passed to the <input>, for example by React Hook Form's register(). */
  ref?: Ref<HTMLInputElement>;
}

/** Native checkbox with its label, for multi-select filters and settings. */
export function Checkbox({ label, disabled, ...rest }: CheckboxProps) {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2 text-body',
        disabled ? 'cursor-not-allowed text-ink-subtle' : 'cursor-pointer text-ink',
      )}
    >
      <span className="relative inline-flex shrink-0">
        <input
          {...rest}
          type="checkbox"
          disabled={disabled}
          className={cn(
            'peer h-checkbox w-checkbox appearance-none rounded-sm border border-border-strong bg-surface',
            'transition-colors duration-fast',
            'checked:border-primary-600 checked:bg-primary-600',
            'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted',
            'disabled:checked:border-border disabled:checked:bg-surface-muted',
          )}
        />
        <span className="pointer-events-none absolute inset-0 hidden items-center justify-center text-on-primary peer-checked:flex peer-disabled:text-ink-subtle">
          <Check {...iconProps('sm')} aria-hidden="true" />
        </span>
      </span>
      <span>{label}</span>
    </label>
  );
}
