import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Link } from './Link';

describe('Link', () => {
  it('renders an internal link', () => {
    render(<Link href="/dashboard">Go to the dashboard</Link>);
    const link = screen.getByRole('link', { name: 'Go to the dashboard' });
    expect(link).toHaveAttribute('href', '/dashboard');
    expect(link).not.toHaveAttribute('target');
    expect(link).toHaveClass('text-primary-600', 'underline');
  });

  it('opens an external link in a new tab and says so', () => {
    render(
      <Link href="https://uktenders.gov.in" external>
        Open on the portal
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Open on the portal (opens in a new tab)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('can look like a primary button', () => {
    render(
      <Link href="/login" variant="button">
        Start with your email
      </Link>,
    );
    expect(screen.getByRole('link')).toHaveClass('bg-primary-600', 'h-10');
  });
});
