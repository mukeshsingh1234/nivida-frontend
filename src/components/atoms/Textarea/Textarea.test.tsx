import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders a multi-line box at least 96px high that resizes vertically', () => {
    render(<Textarea aria-label="Business" />);
    const textarea = screen.getByRole('textbox', { name: 'Business' });
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveClass('min-h-textarea', 'resize-y');
    expect(textarea).toHaveAttribute('rows', '4');
  });

  it('takes typing', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Business" />);
    await user.type(screen.getByRole('textbox'), 'Road work');
    expect(screen.getByRole('textbox')).toHaveValue('Road work');
  });

  it('shows the error and disabled states', () => {
    render(
      <>
        <Textarea aria-label="Invalid" invalid />
        <Textarea aria-label="Disabled" disabled />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Invalid' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
  });
});
