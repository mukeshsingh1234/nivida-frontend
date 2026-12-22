import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Input } from './Input';

describe('Input', () => {
  it('renders a 40px text box with the border-strong border', () => {
    render(<Input aria-label="District" />);
    const input = screen.getByRole('textbox', { name: 'District' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveClass('h-10', 'border-border-strong');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('takes typing and calls onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="District" onChange={onChange} />);
    await user.type(screen.getByRole('textbox'), 'Dehradun');
    expect(screen.getByRole('textbox')).toHaveValue('Dehradun');
    expect(onChange).toHaveBeenCalledTimes(8);
  });

  it('shows the placeholder', () => {
    render(<Input aria-label="Search" placeholder="Search tenders" />);
    expect(screen.getByPlaceholderText('Search tenders')).toBeInTheDocument();
  });

  it('marks an error with aria-invalid and the danger border', () => {
    render(<Input aria-label="Value" invalid />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveClass('border-danger');
  });

  it('can be disabled', () => {
    render(<Input aria-label="District" disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('accepts other input types', () => {
    render(<Input aria-label="Email" type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('passes ref to the input element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="Email" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Email' }));
  });

  it('uses the mono type style for codes', () => {
    render(<Input aria-label="Code" mono />);
    const field = screen.getByRole('textbox', { name: 'Code' });
    expect(field).toHaveClass('font-mono', 'text-mono');
    expect(field).not.toHaveClass('text-body');
  });
});
