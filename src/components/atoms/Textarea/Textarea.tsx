import type { TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

import { fieldClasses } from '../shared/field';

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'className' | 'style' | 'aria-invalid'
> {
  invalid?: boolean;
}

/** Multi-line text box: at least 96px high and resizable vertically. Used inside a FormField. */
export function Textarea({ invalid = false, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(fieldClasses(invalid), 'min-h-textarea resize-y py-2')}
    />
  );
}
