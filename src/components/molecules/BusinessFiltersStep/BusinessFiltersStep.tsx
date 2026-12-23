import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import { FilterFields, type FilterFieldsProps } from '@/components/molecules/BusinessFields';
import { StepCard } from '@/components/molecules/shared/form';

export interface BusinessFiltersStepProps extends FilterFieldsProps {
  formError?: string;
  submitting?: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onBack: () => void;
}

/** Step 2 of onboarding: hard filters for matching. Props only. */
export function BusinessFiltersStep({
  fields,
  errors,
  formError,
  minValue,
  maxValue,
  submitting = false,
  onSubmit,
  onBack,
}: BusinessFiltersStepProps) {
  return (
    <StepCard
      id="business-filters-title"
      title="Which tenders do you want?"
      intro="We only show tenders that pass these filters. You can change them later."
      formError={formError}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        <FilterFields fields={fields} errors={errors} minValue={minValue} maxValue={maxValue} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={submitting} loadingLabel="Saving…">
            Save and continue
          </Button>
          <Button variant="ghost" onClick={onBack} disabled={submitting}>
            Back
          </Button>
        </div>
      </form>
    </StepCard>
  );
}
