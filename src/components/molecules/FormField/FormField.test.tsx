import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '@/components/atoms/Checkbox';
import { Input } from '@/components/atoms/Input';

import { FormField } from './FormField';

describe('FormField', () => {
  it('connects the label to the control', () => {
    render(<FormField label="Email">{(field) => <Input {...field} />}</FormField>);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('connects the help text with aria-describedby', () => {
    render(
      <FormField label="Business" help="50 to 1000 characters.">
        {(field) => <Input {...field} />}
      </FormField>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('50 to 1000 characters.');
    expect(screen.getByText('50 to 1000 characters.')).toHaveClass('text-ink-muted');
  });

  it('shows the error instead of the help, marks the control invalid and adds the alert icon', () => {
    const { container } = render(
      <FormField
        label="Maximum value"
        help="In rupees."
        error="Enter a number, for example 50000000."
      >
        {(field) => <Input {...field} />}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Maximum value' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a number, for example 50000000.');
    expect(screen.queryByText('In rupees.')).not.toBeInTheDocument();
    expect(screen.getByText('Enter a number, for example 50000000.')).toHaveClass('text-danger');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses a given id', () => {
    render(
      <FormField label="Email" id="login-email">
        {(field) => <Input {...field} />}
      </FormField>,
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'login-email');
  });

  it('groups checkboxes in a fieldset with a legend', () => {
    render(
      <FormField label="States" help="Pick every state." group>
        {() => (
          <>
            <Checkbox label="Uttarakhand" />
            <Checkbox label="Himachal Pradesh" />
          </>
        )}
      </FormField>,
    );
    const group = screen.getByRole('group', { name: 'States' });
    expect(group).toHaveAccessibleDescription('Pick every state.');
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });
});
