import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toast, TOAST_SUCCESS_MS } from './Toast';

afterEach(() => vi.useRealTimers());

describe('Toast', () => {
  it('shows a success message as a status and closes after 5 seconds', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(<Toast tone="success" message="Source added: cppp." onDismiss={onDismiss} />);
    expect(screen.getByRole('status')).toHaveTextContent('Source added: cppp.');
    act(() => vi.advanceTimersByTime(TOAST_SUCCESS_MS - 1));
    expect(onDismiss).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('shows an error as an alert that stays until dismissed', () => {
    vi.useFakeTimers();
    const onDismiss = vi.fn();
    render(<Toast tone="danger" message="Please sign in to continue." onDismiss={onDismiss} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Please sign in to continue.');
    act(() => vi.advanceTimersByTime(TOAST_SUCCESS_MS * 2));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('runs the action and the dismiss button', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const retry = vi.fn();
    render(
      <Toast
        tone="danger"
        message="Something went wrong."
        action={{ label: 'Retry', onClick: retry }}
        onDismiss={onDismiss}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('sits at the bottom of the viewport with shadow-md', () => {
    render(<Toast tone="success" message="Saved." onDismiss={vi.fn()} />);
    expect(screen.getByRole('status')).toHaveClass('fixed', 'bottom-4', 'shadow-md', 'rounded-lg');
  });
});
