import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { StepCard, type FieldBinding } from '@/components/molecules/shared/form';
import { formatINR } from '@/lib/format';
import { INDIAN_STATES } from '@/lib/states';

/** types of PUT /me/business_profile (api-contracts.md). */
export const OPPORTUNITY_TYPES = [
  { value: 'tender', label: 'Tenders' },
  { value: 'grant', label: 'Grants' },
  { value: 'auction', label: 'Auctions' },
  { value: 'rfp', label: 'Requests for proposal (RFP)' },
] as const;

type Field = 'states' | 'types' | 'min_value' | 'max_value';

export interface BusinessFiltersStepProps {
  /** states and types are checkbox groups: the same binding goes on every box. */
  fields: Record<Field, FieldBinding>;
  errors?: Partial<Record<Field, string>>;
  formError?: string;
  /** The amounts typed so far, repeated in lakh and crore under the box. */
  minValue?: number;
  maxValue?: number;
  submitting?: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onBack: () => void;
}

const amountHelp = (value: number | undefined, empty: string) =>
  value !== undefined && Number.isFinite(value) ? formatINR(value) : empty;

/** Step 2 of onboarding: hard filters for matching. Props only. */
export function BusinessFiltersStep({
  fields,
  errors = {},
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
        <FormField
          label="States"
          help="Pick every state where you can work."
          error={errors.states}
          group
        >
          {() => (
            <div className="grid gap-2 md:grid-cols-3">
              {INDIAN_STATES.map((state) => (
                <Checkbox
                  key={state.code}
                  {...fields.states}
                  value={state.code}
                  label={state.name}
                />
              ))}
            </div>
          )}
        </FormField>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Minimum tender value (Rs)"
            help={amountHelp(minValue, 'Optional. For example 1000000.')}
            error={errors.min_value}
          >
            {(field) => (
              <Input {...field} {...fields.min_value} inputMode="numeric" autoComplete="off" />
            )}
          </FormField>
          <FormField
            label="Maximum tender value (Rs)"
            help={amountHelp(maxValue, 'Optional. For example 50000000.')}
            error={errors.max_value}
          >
            {(field) => (
              <Input {...field} {...fields.max_value} inputMode="numeric" autoComplete="off" />
            )}
          </FormField>
        </div>
        <FormField label="Types" error={errors.types} group>
          {() => (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {OPPORTUNITY_TYPES.map((type) => (
                <Checkbox
                  key={type.value}
                  {...fields.types}
                  value={type.value}
                  label={type.label}
                />
              ))}
            </div>
          )}
        </FormField>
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
