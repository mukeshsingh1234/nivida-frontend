import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TenderCard, type TenderCardData } from '.';

const tender: TenderCardData = {
  tender_id: 90412,
  title: 'Construction of RCC road, km 12 to 18, Vikasnagar',
  department: 'PWD Uttarakhand',
  state: 'UK',
  value: 2450000,
  closing_at: '2027-01-06T11:00:00Z',
  status: 'open',
  score: 0.87,
  reasons: ['road work', 'Dehradun district'],
  documents_locked: false,
  saved: false,
};
const now = new Date('2026-12-23T06:00:00Z');

describe('TenderCard', () => {
  it('links to the tender and shows why it fits', () => {
    render(<TenderCard onFeedback={vi.fn()} onSave={vi.fn()} tender={tender} now={now} />);
    expect(screen.getByRole('link', { name: tender.title })).toHaveAttribute(
      'href',
      '/tenders/90412',
    );
    expect(screen.getByText('PWD Uttarakhand · Uttarakhand')).toBeInTheDocument();
    expect(screen.getByText('87% match')).toBeInTheDocument();
    expect(screen.getByText('Why it fits: road work, Dehradun district')).toBeInTheDocument();
    expect(screen.getByText('Rs 24.50 lakh')).toBeInTheDocument();
    expect(screen.getByText('Closes in 14 days')).toBeInTheDocument();
    expect(screen.queryByText('Amended')).not.toBeInTheDocument();
  });

  it('shows an amended tender, a state code it does not know and missing values', () => {
    render(
      <TenderCard
        onFeedback={vi.fn()}
        onSave={vi.fn()}
        tender={{
          ...tender,
          status: 'amended',
          department: null,
          state: 'XX',
          value: null,
          closing_at: null,
          reasons: [],
        }}
      />,
    );
    expect(screen.getByText('Amended')).toBeInTheDocument();
    expect(screen.getByText('XX')).toBeInTheDocument();
    expect(screen.getByText('Value not stated')).toBeInTheDocument();
    expect(screen.getByText('Closing date not stated')).toBeInTheDocument();
    expect(screen.queryByText(/Why it fits/)).not.toBeInTheDocument();
  });

  it('leaves the meta line out when there is nothing in it', () => {
    render(
      <TenderCard
        onFeedback={vi.fn()}
        onSave={vi.fn()}
        tender={{ ...tender, department: null, state: null }}
        now={now}
      />,
    );
    expect(screen.queryByText(/·/)).not.toBeInTheDocument();
  });

  it('saves a tender and takes it out again', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { rerender } = render(
      <TenderCard tender={tender} onSave={onSave} onFeedback={vi.fn()} now={now} />,
    );
    await user.click(screen.getByRole('button', { name: `Save tender: ${tender.title}` }));
    expect(onSave).toHaveBeenLastCalledWith(true);
    rerender(
      <TenderCard
        tender={{ ...tender, saved: true }}
        onSave={onSave}
        onFeedback={vi.fn()}
        now={now}
      />,
    );
    await user.click(screen.getByRole('button', { name: `Remove from saved: ${tender.title}` }));
    expect(onSave).toHaveBeenLastCalledWith(false);
  });

  it('shows the answer and passes a new one on', async () => {
    const user = userEvent.setup();
    const onFeedback = vi.fn();
    render(
      <TenderCard
        tender={tender}
        onSave={vi.fn()}
        feedback={{ relevant: false }}
        onFeedback={onFeedback}
        now={now}
      />,
    );
    expect(screen.getByRole('button', { name: 'Not relevant', pressed: true })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Relevant' }));
    expect(onFeedback).toHaveBeenCalledWith({ relevant: true });
  });

  it('says when a saved tender is over or its documents are locked, and hides an empty score', () => {
    const props = { onFeedback: vi.fn(), onSave: vi.fn(), now };
    const { rerender } = render(
      <TenderCard
        {...props}
        tender={{ ...tender, status: 'cancelled', score: 0, reasons: [], documents_locked: true }}
      />,
    );
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByText('Documents locked')).toBeInTheDocument();
    expect(screen.queryByText(/% match/)).not.toBeInTheDocument();
    for (const [status, label] of [
      ['closed', 'Closed'],
      ['awarded', 'Awarded'],
    ] as const) {
      rerender(<TenderCard {...props} tender={{ ...tender, status }} />);
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });
});
