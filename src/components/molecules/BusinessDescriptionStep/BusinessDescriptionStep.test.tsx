import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  DESCRIPTION_EXAMPLES,
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
} from '@/components/molecules/BusinessFields';

import { BusinessDescriptionStep, type BusinessDescriptionStepProps } from '.';

function renderStep(props: Partial<BusinessDescriptionStepProps> = {}) {
  const onUseExample = vi.fn();
  const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
  render(
    <BusinessDescriptionStep
      field={{ name: 'description', onChange: vi.fn(), onBlur: vi.fn(), ref: () => {} }}
      length={12}
      onUseExample={onUseExample}
      onSubmit={onSubmit}
      {...props}
    />,
  );
  return { onUseExample, onSubmit, user: userEvent.setup() };
}

describe('BusinessDescriptionStep', () => {
  it('shows the limits and the count under the box', () => {
    renderStep();
    expect(screen.getByRole('textbox', { name: 'Your business' })).toHaveAccessibleDescription(
      '50 to 1000 characters. You have written 12.',
    );
  });

  it('offers examples that the backend would accept', async () => {
    const { user, onUseExample, onSubmit } = renderStep();
    for (const { text } of DESCRIPTION_EXAMPLES) {
      expect(text.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
      expect(text.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    }
    await user.click(screen.getByRole('button', { name: 'IT supplier' }));
    expect(onUseExample).toHaveBeenCalledWith(DESCRIPTION_EXAMPLES[1]!.text);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows the field error under the box and other errors above the form', () => {
    renderStep({
      error: 'Write at least 50 characters about your business.',
      formError: 'Something went wrong on our side.',
    });
    const box = screen.getByRole('textbox', { name: 'Your business' });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription('Write at least 50 characters about your business.');
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on our side.');
  });

  it('submits with Continue', async () => {
    const { user, onSubmit } = renderStep();
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
