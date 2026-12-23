import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { Switch } from '.';

it('says what it switches and its state, and works with the keyboard', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { rerender } = render(<Switch label="Alerts on Email" checked onChange={onChange} />);
  expect(screen.getByRole('switch', { name: 'Alerts on Email' })).toBeChecked();
  expect(screen.getByText('On')).toBeInTheDocument();
  await user.tab();
  await user.keyboard(' ');
  expect(onChange).toHaveBeenLastCalledWith(false);
  rerender(<Switch label="Alerts on Email" checked={false} onChange={onChange} />);
  expect(screen.getByRole('switch')).not.toBeChecked();
  expect(screen.getByText('Off')).toBeInTheDocument();
  await user.click(screen.getByRole('switch'));
  expect(onChange).toHaveBeenLastCalledWith(true);
});
