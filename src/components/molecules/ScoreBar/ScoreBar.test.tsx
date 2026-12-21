import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ScoreBar } from './ScoreBar';

describe('ScoreBar', () => {
  it('shows the score as a rounded percentage with tabular figures', () => {
    const { container } = render(<ScoreBar score={0.876} />);
    expect(screen.getByText('88% match')).toHaveClass('nv-num');
    const meter = container.querySelector('meter');
    expect(meter).toHaveAttribute('value', '0.876');
    expect(meter).toHaveAttribute('aria-hidden', 'true');
    expect(meter).toHaveClass('nv-scorebar');
  });

  it.each([
    [-0.2, '0% match'],
    [1.5, '100% match'],
    [Number.NaN, '0% match'],
    [0, '0% match'],
    [1, '100% match'],
  ])('clamps %s to the 0 to 1 range', (score, text) => {
    render(<ScoreBar score={score} />);
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});
