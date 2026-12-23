import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import LandingPage from '@/app/(public)/page';

it('says what Nivida does and leads to sign-in', () => {
  render(<LandingPage />);
  expect(
    screen.getByRole('heading', { level: 1, name: 'Government tenders that fit your business' }),
  ).toBeInTheDocument();
  for (const name of ['Sign in', 'Start with your email']) {
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/login');
  }
  expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(3);
  // The sample tender must never read as a real one.
  expect(screen.getByRole('figure', { name: 'Example' })).toHaveTextContent('87% match');
});
