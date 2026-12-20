import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is labelled by its text and toggles when the label is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="Uttarakhand" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Uttarakhand' });
    expect(box).not.toBeChecked();

    await user.click(screen.getByText('Uttarakhand'));

    expect(box).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('toggles with the space key', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Works" />);
    await user.tab();
    expect(screen.getByRole('checkbox')).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('can start checked', () => {
    render(<Checkbox label="Works" defaultChecked />);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('is disabled with a subtle label and cannot be toggled', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Uttar Pradesh" disabled />);
    await user.click(screen.getByText('Uttar Pradesh'));
    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(screen.getByText('Uttar Pradesh').closest('label')).toHaveClass('text-ink-subtle');
  });
});
