import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('is a full-width line hidden from screen readers that pulses unless motion is reduced', () => {
    render(<Skeleton />);
    const skeleton = screen.getByTestId('skeleton');
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveClass('h-4', 'w-full', 'animate-pulse', 'motion-reduce:animate-none');
  });

  it.each([
    ['heading', '1/2', 'h-6', 'w-1/2'],
    ['block', '1/3', 'h-full', 'w-1/3'],
    ['line', '2/3', 'h-4', 'w-2/3'],
  ] as const)('has the %s shape at %s width', (shape, width, h, w) => {
    render(<Skeleton shape={shape} width={width} />);
    expect(screen.getByTestId('skeleton')).toHaveClass(h, w);
  });
});
