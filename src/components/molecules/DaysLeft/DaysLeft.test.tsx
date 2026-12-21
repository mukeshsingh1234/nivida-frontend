import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DaysLeft } from './DaysLeft';

// 20 Dec 2026, 10:00 am IST
const now = new Date('2026-12-20T04:30:00Z');

function renderAt(closingAt: string) {
  return render(<DaysLeft closingAt={closingAt} now={now} />);
}

describe('DaysLeft', () => {
  it('uses ink-muted for 4 days or more', () => {
    renderAt('2027-01-01T09:30:00Z');
    expect(screen.getByText('Closes in 12 days').parentElement).toHaveClass('text-ink-muted');
  });

  it('uses the warning tone for 3 days or fewer', () => {
    renderAt('2026-12-23T09:30:00Z');
    expect(screen.getByText('Closes in 3 days').parentElement).toHaveClass('text-warning');
  });

  it('says tomorrow for 1 day', () => {
    renderAt('2026-12-21T09:30:00Z');
    expect(screen.getByText('Closes tomorrow').parentElement).toHaveClass('text-warning');
  });

  it('gives the IST time when it closes today', () => {
    renderAt('2026-12-20T09:30:00Z');
    expect(screen.getByText('Closes today 3:00 pm').parentElement).toHaveClass('text-warning');
  });

  it('says Closed in the danger tone once closed', () => {
    renderAt('2026-12-20T03:30:00Z');
    expect(screen.getByText('Closed').parentElement).toHaveClass('text-danger');
  });

  it('puts the closing date in a time element and hides the icon', () => {
    const { container } = renderAt('2027-01-01T09:30:00Z');
    expect(screen.getByText('Closes in 12 days').tagName).toBe('TIME');
    expect(screen.getByText('Closes in 12 days')).toHaveAttribute(
      'datetime',
      '2027-01-01T09:30:00Z',
    );
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the current time by default', () => {
    render(<DaysLeft closingAt="2000-01-01T00:00:00Z" />);
    expect(screen.getByText('Closed')).toBeInTheDocument();
  });
});
