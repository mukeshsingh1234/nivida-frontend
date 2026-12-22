import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SourceForm, type SourceFormProps } from './SourceForm';

const binding = (name: string) => ({ name, onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() });
const fields = {
  name: binding('name'),
  type: binding('type'),
  base_url: binding('base_url'),
  schedule: binding('schedule'),
  settings: binding('settings'),
};

function renderForm(props: Partial<SourceFormProps> = {}) {
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  const onCancel = vi.fn();
  render(
    <SourceForm
      fields={fields}
      type="website"
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onSubmit, onCancel };
}

describe('SourceForm', () => {
  it('has a labelled field for every source setting', () => {
    renderForm();
    expect(screen.getByRole('heading', { level: 2, name: 'Add a source' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Type' })).toHaveTextContent('WebsiteJSON API');
    expect(screen.getByRole('textbox', { name: 'Base URL' })).toHaveAttribute('type', 'url');
    expect(screen.getByRole('textbox', { name: 'Schedule' })).toHaveClass('font-mono');
    expect(screen.getByRole('textbox', { name: 'Schedule' })).toHaveAccessibleDescription(
      'For example 0 */2 * * * runs every two hours (UTC).',
    );
    expect(screen.getByRole('textbox', { name: 'Settings' })).toHaveClass('font-mono');
  });

  it('shows the website settings example', () => {
    renderForm();
    const settings = screen.getByRole('textbox', { name: 'Settings' });
    expect(settings).toHaveAttribute(
      'placeholder',
      '{ "list_selector": "#activeTenders tr", "pages": 3 }',
    );
    expect(settings).toHaveAccessibleDescription(/CSS selectors and paging/);
  });

  it('changes the settings help with the type', () => {
    renderForm({ type: 'api_json' });
    const settings = screen.getByRole('textbox', { name: 'Settings' });
    expect(settings).toHaveAttribute('placeholder', '{ }');
    expect(settings).toHaveAccessibleDescription(/JSON paths of the field map/);
  });

  it('shows field errors under their fields and other errors above the form', () => {
    renderForm({
      errors: {
        name: 'A source with this name already exists.',
        schedule: 'schedule must be a valid cron expression.',
      },
      formError: 'Something went wrong on our side. Please try again in a few minutes.',
    });
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription(
      'A source with this name already exists.',
    );
    expect(screen.getByRole('textbox', { name: 'Schedule' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong on our side. Please try again in a few minutes.',
    );
  });

  it('submits and cancels', async () => {
    const user = userEvent.setup();
    const { onSubmit, onCancel } = renderForm();
    await user.click(screen.getByRole('button', { name: 'Add source' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('shows a busy button while adding', () => {
    renderForm({ submitting: true });
    expect(screen.getByRole('button', { name: /Adding source…/ })).toBeDisabled();
  });
});
