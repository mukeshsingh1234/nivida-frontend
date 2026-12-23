import { useId } from 'react';

import { Button } from '@/components/atoms/Button';

/** The reasons POST /feedback accepts (api-contracts.md). */
export type NotRelevantReason = 'wrong_work' | 'wrong_area' | 'too_big' | 'too_small' | 'other';

const REASONS: { value: NotRelevantReason; label: string }[] = [
  { value: 'wrong_work', label: 'Wrong type of work' },
  { value: 'wrong_area', label: 'Wrong location' },
  { value: 'too_big', label: 'Value too high' },
  { value: 'too_small', label: 'Value too low' },
  { value: 'other', label: 'Other reason' },
];

export interface ReasonChipsProps {
  value?: NotRelevantReason;
  onChange: (reason: NotRelevantReason) => void;
}

/** Why a tender is not relevant: optional, one tap (design-system.md, ReasonChips). */
export function ReasonChips({ value, onChange }: ReasonChipsProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2">
      <p id={labelId} className="text-body-sm text-ink-muted">
        Why? (optional)
      </p>
      <div className="flex flex-wrap gap-2">
        {REASONS.map((reason) => (
          <Button
            key={reason.value}
            variant="outline"
            size="sm"
            pressed={value === reason.value}
            onClick={() => {
              if (value !== reason.value) onChange(reason.value);
            }}
          >
            {reason.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
