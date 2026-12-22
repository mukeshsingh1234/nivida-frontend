import { ChevronDown } from 'lucide-react';
import type { Ref, SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

import { fieldClasses } from '../shared/field';
import { iconProps } from '../shared/icon';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'className' | 'style' | 'aria-invalid' | 'children' | 'multiple'
> {
  options: SelectOption[];
  /** Text of an empty first option, for example "Choose a type". */
  placeholder?: string;
  invalid?: boolean;
  /** Passed to the <select>, for example by React Hook Form's register(). */
  ref?: Ref<HTMLSelectElement>;
}

/** Native select with the Input look and a chevron. Used inside a FormField. */
export function Select({ options, placeholder, invalid = false, ...rest }: SelectProps) {
  return (
    <span className="relative block">
      <select
        {...rest}
        aria-invalid={invalid || undefined}
        className={cn(fieldClasses(invalid), 'h-10 cursor-pointer appearance-none pr-10')}
      >
        {placeholder !== undefined && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
        <ChevronDown {...iconProps('md')} aria-hidden="true" />
      </span>
    </span>
  );
}
