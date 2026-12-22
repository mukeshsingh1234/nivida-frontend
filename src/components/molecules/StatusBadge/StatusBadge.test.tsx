import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it.each([
    ['active', 'Active', 'text-success'],
    ['paused', 'Paused', 'text-ink-muted'],
  ] as const)('source %s -> %s', (status, text, tone) => {
    render(<StatusBadge kind="source" status={status} />);
    expect(screen.getByText(text)).toHaveClass(tone);
  });

  it.each([
    ['ok', 'Succeeded', 'text-success'],
    ['failed', 'Failed', 'text-danger'],
    ['blocked', 'Blocked', 'text-danger'],
    ['layout_changed', 'Layout changed', 'text-warning'],
  ] as const)('run %s -> %s', (status, text, tone) => {
    const { container } = render(<StatusBadge kind="run" status={status} />);
    expect(screen.getByText(text)).toHaveClass(tone);
    // Always a word and an icon: colour never carries the meaning alone.
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('says Never run in the neutral tone before the first run', () => {
    const { container } = render(<StatusBadge kind="run" status={null} />);
    expect(screen.getByText('Never run')).toHaveClass('text-ink-muted');
    expect(container.querySelector('svg')).toBeNull();
  });
});
