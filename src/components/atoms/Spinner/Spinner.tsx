import { cn } from '@/lib/cn';

export interface SpinnerProps {
  /** Says what is loading, for example "Loading recommendations". */
  label: string;
  /** Show the label next to the spinner (default) or only to screen readers. */
  labelVisible?: boolean;
}

/** For short actions only; lists and pages use Skeleton. */
export function Spinner({ label, labelVisible = true }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-body-sm text-ink-muted">
      <span className="nv-spinner text-primary-500" aria-hidden="true" />
      <span className={cn(!labelVisible && 'sr-only')}>{label}</span>
    </span>
  );
}
