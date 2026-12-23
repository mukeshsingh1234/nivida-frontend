import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import {
  DescriptionField,
  type DescriptionFieldProps,
} from '@/components/molecules/BusinessFields';
import { StepCard } from '@/components/molecules/shared/form';

export interface BusinessDescriptionStepProps extends DescriptionFieldProps {
  formError?: string;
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
      title="Describe your business"
      intro="Say what work you do, where, and up to what value. Nivida uses it to find tenders that fit you."
      formError={formError}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <DescriptionField
          field={binding}
          length={length}
          error={error}
          onUseExample={onUseExample}
        />
        <div>
          <Button type="submit">Continue</Button>
        </div>
      </form>
    </StepCard>
  );
}
