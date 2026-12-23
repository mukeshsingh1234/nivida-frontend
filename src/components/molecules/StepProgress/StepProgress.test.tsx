import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepProgress } from './StepProgress';

const steps = ['Business', 'Filters', 'Alerts'];

describe('StepProgress', () => {
  it('marks the current step and says which steps are done', () => {
    render(<StepProgress steps={steps} current={1} />);
    expect(screen.getByRole('navigation', { name: 'Progress' })).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Business(done)');
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[2]).toHaveTextContent('3.Alerts');
    expect(items[2]).not.toHaveAttribute('aria-current');
  });
});
