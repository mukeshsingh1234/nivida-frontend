import { render, screen } from '@testing-library/react';
import { Inbox } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import { Button } from '@/components/atoms/Button';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows the title, the text and the action', () => {
    render(
      <EmptyState icon={Inbox} title="No sources yet" action={<Button>Add a source</Button>}>
        Add the first portal to start collecting tenders.
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { name: 'No sources yet' })).toHaveClass('text-h3');
    expect(screen.getByText('Add the first portal to start collecting tenders.')).toHaveClass(
      'text-ink-muted',
    );
    expect(screen.getByRole('button', { name: 'Add a source' })).toBeInTheDocument();
  });

  it('uses the brand blue icon, or danger for a load error', () => {
    const { container, rerender } = render(
      <EmptyState icon={Inbox} title="Empty">
        Nothing here.
      </EmptyState>,
    );
    expect(container.querySelector('svg')?.parentElement).toHaveClass('text-primary-500');
    rerender(
      <EmptyState icon={Inbox} title="Could not load sources" error>
        Something went wrong.
      </EmptyState>,
    );
    expect(container.querySelector('svg')?.parentElement).toHaveClass('text-danger');
  });

  it('has no action when none is given', () => {
    render(
      <EmptyState icon={Inbox} title="Empty">
        Nothing here.
      </EmptyState>,
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
