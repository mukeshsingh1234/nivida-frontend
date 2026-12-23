import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FilterBar, type FilterBarProps } from '.';

const empty = { state: '', min_value: '', max_value: '', closing_within_days: '' };

function renderBar(props: Partial<FilterBarProps> = {}) {
  const onApply = vi.fn();
  const onClear = vi.fn();
  render(<FilterBar values={empty} onApply={onApply} onClear={onClear} {...props} />);
  return { onApply, onClear, user: userEvent.setup() };
}

describe('FilterBar', () => {
  it('applies all the filters at once', async () => {
    const { user, onApply } = renderBar();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'State' }), 'Uttarakhand');
    await user.type(screen.getByRole('textbox', { name: 'Minimum value (Rs)' }), '1000000');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Closing' }), 'In 14 days');
    expect(onApply).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(onApply).toHaveBeenCalledWith({
      state: 'UK',
      min_value: '1000000',
      max_value: '',
      closing_within_days: '14',
    });
  });

  it('starts from the filters in use and can clear them', async () => {
    const { user, onClear } = renderBar({ values: { ...empty, state: 'UP' } });
    expect(screen.getByRole('combobox', { name: 'State' })).toHaveValue('UP');
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('shows an error under its field', () => {
    renderBar({ errors: { max_value: 'Enter a number, for example 50000000.' } });
    expect(screen.getByRole('textbox', { name: 'Maximum value (Rs)' })).toHaveAccessibleDescription(
      'Enter a number, for example 50000000.',
    );
  });
});
