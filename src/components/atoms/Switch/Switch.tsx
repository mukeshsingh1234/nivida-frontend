import { cn } from '@/lib/cn';

export interface SwitchProps {
  /** What it turns on or off, read by screen readers: "Alerts on WhatsApp". */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** A single on/off setting that applies at once (design-system.md, Switch). */
export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-md text-label text-ink"
    >
      <span
        className={cn(
          'inline-flex h-6 w-10 shrink-0 items-center rounded-full border px-px transition-colors duration-fast',
          checked
            ? 'justify-end border-primary-600 bg-primary-600'
            : 'justify-start border-border-strong bg-surface-muted',
        )}
      >
        <span
          className={cn(
            'h-checkbox w-checkbox rounded-full border',
            checked ? 'border-surface bg-surface' : 'border-border-strong bg-surface',
          )}
        />
      </span>
      <span aria-hidden="true">{checked ? 'On' : 'Off'}</span>
    </button>
  );
}
