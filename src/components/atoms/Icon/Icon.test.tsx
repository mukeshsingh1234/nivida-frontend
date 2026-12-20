import { render, screen } from '@testing-library/react';
import { Bookmark } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import { Icon } from './Icon';

describe('Icon', () => {
  it('is hidden from screen readers without a label', () => {
    const { container } = render(<Icon icon={Bookmark} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '16');
  });

  it.each([
    ['sm', '12'],
    ['lg', '20'],
  ] as const)('has the %s size', (size, px) => {
    const { container } = render(<Icon icon={Bookmark} size={size} />);
    expect(container.querySelector('svg')).toHaveAttribute('width', px);
  });

  it('is an image with a name when it has a label', () => {
    render(<Icon icon={Bookmark} label="Saved" />);
    expect(screen.getByRole('img', { name: 'Saved' })).toBeInTheDocument();
  });
});
