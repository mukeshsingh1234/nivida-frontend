import { Button } from '@/components/atoms/Button';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Input } from '@/components/atoms/Input';
import { Textarea } from '@/components/atoms/Textarea';
import { FormField } from '@/components/molecules/FormField';
import type { FieldBinding } from '@/components/molecules/shared/form';
import { formatINR } from '@/lib/format';
import { INDIAN_STATES } from '@/lib/states';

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

/** types of PUT /me/business_profile (api-contracts.md). */
export const OPPORTUNITY_TYPES = [
  { value: 'tender', label: 'Tenders' },
  { value: 'grant', label: 'Grants' },
  { value: 'auction', label: 'Auctions' },
  { value: 'rfp', label: 'Requests for proposal (RFP)' },
] as const;

export interface DescriptionFieldProps {
  field: FieldBinding<HTMLTextAreaElement>;
  /** Characters typed so far, for the count under the box. */
  length: number;
  error?: string;
  /** Fills the box with an example the user then edits; without it no examples are shown. */
  onUseExample?: (text: string) => void;
}

/** The business in the user's own words. Shared by onboarding and settings. */
export function DescriptionField({
  field: binding,
  length,
  error,
  onUseExample,
}: DescriptionFieldProps) {
  return (
    <>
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
      {onUseExample ? (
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
      ) : null}
    </>
  );
}

type FilterField = 'states' | 'types' | 'min_value' | 'max_value';

export interface FilterFieldsProps {
  /** states and types are checkbox groups: the same binding goes on every box. */
  fields: Record<FilterField, FieldBinding>;
  errors?: Partial<Record<FilterField, string>>;
  /** The amounts typed so far, repeated in lakh and crore under the box. */
  minValue?: number;
  maxValue?: number;
}

const amountHelp = (value: number | undefined, empty: string) =>
  value !== undefined && Number.isFinite(value) ? formatINR(value) : empty;

/** The hard filters for matching. Shared by onboarding and settings. */
export function FilterFields({ fields, errors = {}, minValue, maxValue }: FilterFieldsProps) {
  return (
    <>
      <FormField
        label="States"
        help="Pick every state where you can work."
        error={errors.states}
        group
      >
        {() => (
          <div className="grid gap-2 md:grid-cols-3">
            {INDIAN_STATES.map((state) => (
              <Checkbox key={state.code} {...fields.states} value={state.code} label={state.name} />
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
              <Checkbox key={type.value} {...fields.types} value={type.value} label={type.label} />
            ))}
          </div>
        )}
      </FormField>
    </>
  );
}
