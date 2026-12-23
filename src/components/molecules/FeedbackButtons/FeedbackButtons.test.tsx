import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FeedbackButtons } from '.';

describe('FeedbackButtons', () => {
  it('starts with no answer and no reasons', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FeedbackButtons title="RCC road" onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Feedback on RCC road' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
    expect(screen.queryByText('Why? (optional)')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Not relevant' }));
    expect(onChange).toHaveBeenCalledWith({ relevant: false });
  });

  it('does nothing when the same answer is tapped again', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FeedbackButtons title="RCC road" value={{ relevant: true }} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: 'Relevant', pressed: true }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ['Wrong type of work', 'wrong_work'],
    ['Wrong location', 'wrong_area'],
    ['Value too high', 'too_big'],
    ['Value too low', 'too_small'],
    ['Other reason', 'other'],
  ])('offers "%s" after Not relevant', async (label, reason) => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(
      <FeedbackButtons title="RCC road" value={{ relevant: false }} onChange={onChange} />,
    );
    expect(screen.getByRole('group', { name: 'Why? (optional)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: label }));
    expect(onChange).toHaveBeenCalledWith({ relevant: false, reason });
    onChange.mockClear();
    rerender(
      <FeedbackButtons
        title="RCC road"
        value={{ relevant: false, reason: reason as 'other' }}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: label, pressed: true }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
