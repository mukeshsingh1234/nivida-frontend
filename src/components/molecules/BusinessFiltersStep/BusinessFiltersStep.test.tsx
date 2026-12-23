import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';

import { BusinessFiltersStep, type BusinessFiltersStepProps } from '.';

interface Values {
  states: string[];
  types: string[];
  min_value: string;
  max_value: string;
}

/** With a real form, so the checkbox groups are tested the way the page uses them. */
function Harness({
  onValues,
  ...props
}: Partial<BusinessFiltersStepProps> & { onValues: (values: Values) => void }) {
  const { register, handleSubmit } = useForm<Values>({
    defaultValues: { states: ['UK'], types: ['tender'], min_value: '', max_value: '' },
  });
  return (
    <BusinessFiltersStep
      fields={{
        states: register('states'),
        types: register('types'),
        min_value: register('min_value'),
        max_value: register('max_value'),
      }}
      onSubmit={handleSubmit((values) => onValues(values))}
      onBack={vi.fn()}
      {...props}
    />
  );
}

function renderStep(props: Partial<BusinessFiltersStepProps> = {}) {
  const onValues = vi.fn();
  render(<Harness onValues={onValues} {...props} />);
  return { onValues, user: userEvent.setup() };
}

// 40 checkboxes: slower than the default 5 seconds on a busy machine.
describe('BusinessFiltersStep', { timeout: 20_000 }, () => {
  it('collects states and types as lists of API values', async () => {
    const { user, onValues } = renderStep();
    const states = screen.getByRole('group', { name: 'States' });
    expect(within(states).getAllByRole('checkbox')).toHaveLength(36);
    expect(screen.getByRole('checkbox', { name: 'Uttarakhand' })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'Uttar Pradesh' }));
    await user.click(screen.getByRole('checkbox', { name: 'Auctions' }));
    await user.type(screen.getByRole('textbox', { name: 'Minimum tender value (Rs)' }), '1000000');
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    const values = onValues.mock.calls[0]![0] as Values;
    expect([...values.states].sort()).toEqual(['UK', 'UP']);
    expect([...values.types].sort()).toEqual(['auction', 'tender']);
    expect(values.min_value).toBe('1000000');
  });

  it('repeats the amounts in lakh and crore, and ignores one that is not a number', () => {
    renderStep({ minValue: 1_000_000, maxValue: Number.NaN });
    expect(
      screen.getByRole('textbox', { name: 'Minimum tender value (Rs)' }),
    ).toHaveAccessibleDescription('Rs 10 lakh');
    expect(
      screen.getByRole('textbox', { name: 'Maximum tender value (Rs)' }),
    ).toHaveAccessibleDescription('Optional. For example 50000000.');
  });

  it('shows errors under their fields and other errors above the form', () => {
    renderStep({
      errors: {
        states: 'Pick at least one state.',
        min_value: "Minimum value can't be more than maximum value.",
      },
      formError: 'Something went wrong on our side.',
    });
    expect(screen.getByRole('group', { name: 'States' })).toHaveAccessibleDescription(
      'Pick at least one state.',
    );
    expect(
      screen.getByRole('textbox', { name: 'Minimum tender value (Rs)' }),
    ).toHaveAccessibleDescription("Minimum value can't be more than maximum value.");
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on our side.');
  });

  it('goes back', async () => {
    const onBack = vi.fn();
    const { user } = renderStep({ onBack });
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('is busy while saving', () => {
    renderStep({ submitting: true });
    expect(screen.getByRole('button', { name: /Saving…/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
  });
});
