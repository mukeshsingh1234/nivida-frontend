import { useRef, type ReactNode } from 'react';

import { Button } from '@/components/atoms/Button';

export interface ConfirmActionProps {
  /** The button that opens the question: "Remove". */
  label: string;
  /** Added to the label for screen readers when several look the same: "WhatsApp". */
  subject?: string;
  /** Names what will happen: "Remove this channel?" */
  question: string;
  /** Repeats the action, not "Yes": "Remove channel". */
  confirmLabel: string;
  /** The question is open. The consumer keeps this, so only one is open at a time. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  busy?: boolean;
  busyLabel?: string;
}

const named = (label: string, subject?: string): ReactNode =>
  subject ? (
    <>
      {label}
      <span className="sr-only">: {subject}</span>
    </>
  ) : (
    label
  );

/** Asks once more, in place, before something that can't be undone (design-system.md). */
export function ConfirmAction({
  label,
  subject,
  question,
  confirmLabel,
  open,
  onOpenChange,
  onConfirm,
  busy = false,
  busyLabel,
}: ConfirmActionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cancel = () => {
    // Cancel disappears: give the focus back to the button that opened the question.
    rootRef.current?.querySelector('button')?.focus();
    onOpenChange(false);
  };
  return (
    <div ref={rootRef} className="flex flex-col items-start gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-expanded={open}
        disabled={busy}
        onClick={() => onOpenChange(!open)}
      >
        {named(label, subject)}
      </Button>
      {open ? (
        <div role="group" aria-label={question} className="flex flex-col gap-2">
          <p className="text-body-sm text-ink">{question}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="danger"
              size="sm"
              loading={busy}
              loadingLabel={busyLabel}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={cancel}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
