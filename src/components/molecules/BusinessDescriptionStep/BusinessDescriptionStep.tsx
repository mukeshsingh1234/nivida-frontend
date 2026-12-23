import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import { Textarea } from '@/components/atoms/Textarea';
import { FormField } from '@/components/molecules/FormField';
import { StepCard, type FieldBinding } from '@/components/molecules/shared/form';

export const DESCRIPTION_MIN = 50;
export const DESCRIPTION_MAX = 1000;

/** Example paragraphs a user can start from; the first is from api-contracts.md. */
export const DESCRIPTION_EXAMPLES = [
  {
    label: 'Civil contractor',
    text: 'We are a Class A civil contractor in Dehradun doing road and building work up to 5 crore.',
  },
  {
    label: 'IT supplier',
    text: 'We supply computers, printers and networking equipment to government offices in Uttar Pradesh, with installation and yearly maintenance.',
  },
  {
    label: 'Manpower services',
    text: 'We provide housekeeping, security guards and data entry staff to hospitals and government offices in Delhi and Haryana.',
  },
];

export interface BusinessDescriptionStepProps {
  field: FieldBinding<HTMLTextAreaElement>;
  /** Characters typed so far, for the count under the box. */
  length: number;
  error?: string;
  formError?: string;
  /** Fills the box with an example the user then edits. */
  onUseExample: (text: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

/** Step 1 of onboarding: the business in the user's own words. Props only. */
export function BusinessDescriptionStep({
  field: binding,
  length,
  error,
  formError,
  onUseExample,
  onSubmit,
}: BusinessDescriptionStepProps) {
  return (
    <StepCard
      id="business-description-title"
      title="Tell us about your business"
      intro="Say what work you do, where, and up to what value. We use it to find tenders that fit you."
      formError={formError}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <FormField
          label="Your business"
          help={`${DESCRIPTION_MIN} to ${DESCRIPTION_MAX} characters. You have written ${length}.`}
          error={error}
        >
          {(field) => (
            <Textarea
              {...field}
              {...binding}
              rows={6}
              placeholder="We are a civil contractor in Dehradun doing road work…"
            />
          )}
        </FormField>
        <div role="group" aria-label="Start from an example" className="flex flex-col gap-2">
          <p className="text-body-sm text-ink-muted">Start from an example, then change it:</p>
          <div className="flex flex-wrap gap-2">
            {DESCRIPTION_EXAMPLES.map((example) => (
              <Button
                key={example.label}
                variant="secondary"
                size="sm"
                onClick={() => onUseExample(example.text)}
              >
                {example.label}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <Button type="submit">Continue</Button>
        </div>
      </form>
    </StepCard>
  );
}
