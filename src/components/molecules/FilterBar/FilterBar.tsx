import type { FormEvent } from 'react';

import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import { FormField } from '@/components/molecules/FormField';
import { INDIAN_STATES } from '@/lib/states';

/** The filters as text, as they are typed. An empty string is no filter. */
export interface FilterBarValues {
  state: string;
  min_value: string;
  max_value: string;
  closing_within_days: string;
}

export interface FilterBarProps {
  /** The filters in use. Give the bar a new key when they change from outside. */
  values: FilterBarValues;
  errors?: Partial<Record<keyof FilterBarValues, string>>;
  onApply: (values: FilterBarValues) => void;
  onClear: () => void;
}

const STATES = [
  { value: '', label: 'All my states' },
  ...INDIAN_STATES.map(({ code, name }) => ({ value: code, label: name })),
];
const CLOSING = [
  { value: '', label: 'Any time' },
  { value: '3', label: 'In 3 days' },
  { value: '7', label: 'In 7 days' },
  { value: '14', label: 'In 14 days' },
  { value: '30', label: 'In 30 days' },
];

/** Filters above the dashboard list (design-system.md, FilterBar). */
export function FilterBar({ values, errors = {}, onApply, onClear }: FilterBarProps) {
  const active = Object.values(values).some(Boolean);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: keyof FilterBarValues) => String(data.get(name) ?? '');
    onApply({
      state: text('state'),
      min_value: text('min_value'),
      max_value: text('max_value'),
      closing_within_days: text('closing_within_days'),
    });
  };
  return (
    <form
      noValidate
      aria-label="Filter tenders"
      onSubmit={onSubmit}
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm"
    >
      <div className="grid gap-4 md:grid-cols-4">
        <FormField label="State" error={errors.state}>
          {(field) => (
            <Select {...field} name="state" defaultValue={values.state} options={STATES} />
          )}
        </FormField>
        <FormField label="Minimum value (Rs)" error={errors.min_value}>
          {(field) => (
            <Input
              {...field}
              name="min_value"
              defaultValue={values.min_value}
              inputMode="numeric"
              autoComplete="off"
              placeholder="1000000"
            />
          )}
        </FormField>
        <FormField label="Maximum value (Rs)" error={errors.max_value}>
          {(field) => (
            <Input
              {...field}
              name="max_value"
              defaultValue={values.max_value}
              inputMode="numeric"
              autoComplete="off"
              placeholder="50000000"
            />
          )}
        </FormField>
        <FormField label="Closing" error={errors.closing_within_days}>
          {(field) => (
            <Select
              {...field}
              name="closing_within_days"
              defaultValue={values.closing_within_days}
              options={CLOSING}
            />
          )}
        </FormField>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="secondary" size="sm">
          Apply filters
        </Button>
        {active ? (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        ) : null}
      </div>
    </form>
  );
}
