import { Button } from '@/components/atoms/Button';
import { ReasonChips, type NotRelevantReason } from '@/components/molecules/ReasonChips';

export interface Feedback {
  relevant: boolean;
  reason?: NotRelevantReason;
}

export interface FeedbackButtonsProps {
  /** The tender's title, so a screen reader knows what the answer is about. */
  title: string;
  /** The current answer; leave it out when there is none. */
  value?: Feedback;
  onChange: (feedback: Feedback) => void;
}

/** Relevant or Not relevant, then an optional reason (design-system.md, FeedbackButtons). */
export function FeedbackButtons({ title, value, onChange }: FeedbackButtonsProps) {
  // An answer can be changed but not taken back, so tapping the same one again does nothing.
  const answer = (relevant: boolean) => {
    if (value?.relevant !== relevant) onChange({ relevant });
  };
  return (
    <div role="group" aria-label={`Feedback on ${title}`} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 md:flex">
        <Button
          variant="outline"
          size="sm"
          pressed={value?.relevant === true}
          pressedTone="success"
          onClick={() => answer(true)}
        >
          Relevant
        </Button>
        <Button
          variant="outline"
          size="sm"
          pressed={value?.relevant === false}
          pressedTone="danger"
          onClick={() => answer(false)}
        >
          Not relevant
        </Button>
      </div>
      {value?.relevant === false ? (
        <ReasonChips
          value={value.reason}
          onChange={(reason) => onChange({ relevant: false, reason })}
        />
      ) : null}
    </div>
  );
}
