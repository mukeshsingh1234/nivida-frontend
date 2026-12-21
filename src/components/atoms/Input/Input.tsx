import type { InputHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

import { fieldClasses } from '../shared/field';

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'className' | 'style' | 'aria-invalid'
> {
  /** The field has an error: danger border and aria-invalid="true". */
  invalid?: boolean;
}

/** Single-line text box. Always used inside a FormField, which adds the label. */
export function Input({ invalid = false, type = 'text', ...rest }: InputProps) {
  return (
    <input
      {...rest}
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(fieldClasses(invalid), 'h-10')}
    />
  );
}
