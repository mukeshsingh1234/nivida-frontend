import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Select } from './Select';

const options = [
  { value: 'website', label: 'Website' },
  { value: 'api_json', label: 'JSON API' },
];

describe('Select', () => {
  it('renders the options and a disabled placeholder', () => {
    render(
      <Select aria-label="Type" options={options} placeholder="Choose a type" defaultValue="" />,
    );
    const select = screen.getByRole('combobox', { name: 'Type' });
    expect(select).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Choose a type' })).toBeDisabled();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('changes value with the keyboard and mouse', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select aria-label="Type" options={options} onChange={onChange} />);
    await user.selectOptions(screen.getByRole('combobox'), 'api_json');
    expect(screen.getByRole('combobox')).toHaveValue('api_json');
    expect(onChange).toHaveBeenCalled();
  });

  it('has no placeholder option unless asked', () => {
    render(<Select aria-label="Type" options={options} />);
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('shows the error and disabled states', () => {
    render(
      <>
        <Select aria-label="Invalid" options={options} invalid />
        <Select aria-label="Disabled" options={options} disabled />
      </>,
    );
    expect(screen.getByRole('combobox', { name: 'Invalid' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('combobox', { name: 'Invalid' })).toHaveClass('border-danger');
    expect(screen.getByRole('combobox', { name: 'Disabled' })).toBeDisabled();
  });

  it('passes ref to the select element', () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select aria-label="Type" options={[{ value: 'website', label: 'Website' }]} ref={ref} />,
    );
    expect(ref.current).toBe(screen.getByRole('combobox', { name: 'Type' }));
  });
});
