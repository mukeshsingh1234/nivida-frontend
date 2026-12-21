import { render, screen } from '@testing-library/react';
import { Lock } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import { Badge, type BadgeTone } from './Badge';

describe('Badge', () => {
  it('is neutral by default', () => {
    render(<Badge>Works</Badge>);
    expect(screen.getByText('Works')).toHaveClass('text-ink-muted', 'border-border');
  });

  it.each<[BadgeTone, string, string]>([
    ['info', 'bg-primary-50', 'text-primary-600'],
    ['success', 'bg-success-bg', 'text-success'],
    ['warning', 'bg-warning-bg', 'text-warning'],
    ['danger', 'bg-danger-bg', 'text-danger'],
    ['locked', 'bg-locked-bg', 'text-locked'],
  ])('has the %s tone', (tone, bg, text) => {
    render(<Badge tone={tone}>Label</Badge>);
    expect(screen.getByText('Label')).toHaveClass(bg, text);
  });

  it('shows a 12px decorative icon with the word', () => {
    const { container } = render(
      <Badge tone="locked" icon={Lock}>
        Documents locked
      </Badge>,
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '12');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Documents locked')).toBeInTheDocument();
  });

  it('is not interactive', () => {
    render(<Badge>New</Badge>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
