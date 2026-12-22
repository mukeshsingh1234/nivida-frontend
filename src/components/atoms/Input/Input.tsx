import type { InputHTMLAttributes, Ref } from 'react';

import { cn } from '@/lib/cn';

import { fieldClasses } from '../shared/field';

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'className' | 'style' | 'aria-invalid'
> {
  /** The field has an error: danger border and aria-invalid="true". */
  invalid?: boolean;
  /** Mono text for codes, such as a cron schedule or JSON (design-system.md, SourceForm). */
  mono?: boolean;
  /** Passed to the <input>, for example by React Hook Form's register(). */
  ref?: Ref<HTMLInputElement>;
}

/** Single-line text box. Always used inside a FormField, which adds the label. */
export function Input({ invalid = false, mono = false, type = 'text', ...rest }: InputProps) {
  return (
    <input
      {...rest}
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(fieldClasses(invalid, mono), 'h-10')}
    />
  );
}
