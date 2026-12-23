import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import {
  DescriptionField,
  FilterFields,
  type DescriptionFieldProps,
  type FilterFieldsProps,
} from '@/components/molecules/BusinessFields';
import { StepCard } from '@/components/molecules/shared/form';

export interface BusinessProfileFormProps {
  description: DescriptionFieldProps;
  filters: FilterFieldsProps;
  formError?: string;
  submitting?: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

/** The business paragraph and filters in Settings, saved together. Props only. */
export function BusinessProfileForm({
  description,
  filters,
  formError,
  submitting = false,
  onSubmit,
}: BusinessProfileFormProps) {
  return (
    <StepCard
      id="business-title"
      title="Your business"
      intro="Nivida uses this to find tenders that fit you. New matches start about a minute after you save."
      formError={formError}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        <DescriptionField {...description} />
        <FilterFields {...filters} />
        <div>
          <Button type="submit" loading={submitting} loadingLabel="Saving…">
            Save business
          </Button>
        </div>
      </form>
    </StepCard>
  );
}
