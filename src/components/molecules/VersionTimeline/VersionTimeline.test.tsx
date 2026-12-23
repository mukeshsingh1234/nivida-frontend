import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VersionTimeline } from './VersionTimeline';

describe('VersionTimeline', () => {
  it('lists amendments newest first with the IST date and the change note', () => {
    render(
      <VersionTimeline
        amendments={[
          { at: '2026-12-20T09:00:00Z', change: 'BOQ corrected for item 4' },
          { at: '2026-12-28T09:00:00Z', change: 'closing date moved to 6 Jan' },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('28 Dec 2026, 2:30 pm');
    expect(items[0]).toHaveTextContent('closing date moved to 6 Jan');
    expect(items[1]).toHaveTextContent('BOQ corrected for item 4');
    expect(screen.getAllByRole('time')[0]).toHaveAttribute('datetime', '2026-12-28T09:00:00Z');
  });

  it('says so when nothing changed', () => {
    render(<VersionTimeline amendments={[]} />);
    expect(screen.getByText('No changes since it was published.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
