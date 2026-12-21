import { cn } from '@/lib/cn';

/** Shared look of Input, Textarea and Select (design-system.md, Input). */
export function fieldClasses(invalid: boolean): string {
  return cn(
    'block w-full rounded-md border bg-surface px-3 text-body text-ink',
    'transition-colors duration-fast placeholder:text-ink-subtle',
    'focus-visible:border-primary-500',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle',
    invalid ? 'border-danger' : 'border-border-strong',
  );
}
