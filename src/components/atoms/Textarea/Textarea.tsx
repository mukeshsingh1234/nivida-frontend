import type { Ref, TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

import { fieldClasses } from '../shared/field';

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className' | 'style' | 'aria-invalid'
> {
  invalid?: boolean;
  /** Mono text for codes, such as a cron schedule or JSON (design-system.md, SourceForm). */
  mono?: boolean;
  /** Passed to the <textarea>, for example by React Hook Form's register(). */
  ref?: Ref<HTMLTextAreaElement>;
}

/** Multi-line text box: at least 96px high and resizable vertically. Used inside a FormField. */
export function Textarea({ invalid = false, mono = false, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(fieldClasses(invalid, mono), 'min-h-textarea resize-y py-2')}
    />
  );
}
