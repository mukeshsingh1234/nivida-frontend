import { cn } from '@/lib/cn';

/**
 * Shared look of Input, Textarea and Select (design-system.md, Input).
 * mono: IBM Plex Mono for codes, such as a cron schedule or JSON settings.
 */
export function fieldClasses(invalid: boolean, mono = false): string {
  return cn(
    'block w-full rounded-md border bg-surface px-3 text-ink',
    mono ? 'font-mono text-mono' : 'text-body',
    'transition-colors duration-fast placeholder:text-ink-subtle',
    'focus-visible:border-primary-500',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle',
    invalid ? 'border-danger' : 'border-border-strong',
  );
}
