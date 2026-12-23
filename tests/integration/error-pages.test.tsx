import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import ErrorPage from '@/app/error';
import NotFound from '@/app/not-found';

it('says that a page does not exist and leads home', () => {
  render(<NotFound />);
  expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');
});

it('offers to try a broken page again without showing the technical error', async () => {
  const reset = vi.fn();
  render(<ErrorPage error={new Error('x is undefined')} reset={reset} />);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(screen.queryByText(/undefined/)).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(reset).toHaveBeenCalledOnce();
});
