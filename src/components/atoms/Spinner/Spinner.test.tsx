import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('is a status with a visible label', () => {
    render(<Spinner label="Loading recommendations" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading recommendations');
    expect(screen.getByText('Loading recommendations')).not.toHaveClass('sr-only');
  });

  it('can show the label to screen readers only', () => {
    render(<Spinner label="Saving" labelVisible={false} />);
    expect(screen.getByText('Saving')).toHaveClass('sr-only');
  });
});
