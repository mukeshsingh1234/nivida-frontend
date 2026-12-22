import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SourcesTable, type SourceRow } from './SourcesTable';

const uktenders: SourceRow = {
  id: 3,
  name: 'uktenders',
  type: 'website',
  base_url: 'https://uktenders.gov.in',
  schedule: '0 */2 * * *',
  status: 'active',
  next_run_at: '2026-12-18T08:00:00Z',
  last_success_at: '2026-12-18T06:00:04Z',
  last_run: { status: 'ok', found: 41, new: 6 },
};

const cppp: SourceRow = {
  ...uktenders,
  id: 4,
  name: 'cppp',
  type: 'api_json',
  base_url: 'https://eprocure.gov.in',
  status: 'paused',
  next_run_at: null,
  last_success_at: null,
  last_run: null,
};

function row(name: string) {
  return screen.getByRole('link', { name }).closest('tr')!;
}

describe('SourcesTable', () => {
  it('shows each source with its health', () => {
    render(<SourcesTable sources={[uktenders]} onToggleStatus={vi.fn()} />);
    const cells = within(row('uktenders'));
    expect(screen.getByRole('link', { name: 'uktenders' })).toHaveAttribute(
      'href',
      '/admin/sources/3/runs',
    );
    expect(cells.getByText('https://uktenders.gov.in')).toBeInTheDocument();
    expect(cells.getByText('Website')).toBeInTheDocument();
    expect(cells.getByText('0 */2 * * *')).toHaveClass('font-mono');
    expect(cells.getByText('Active')).toBeInTheDocument();
    expect(cells.getByText('Succeeded')).toBeInTheDocument();
    expect(cells.getByText('41 found, 6 new')).toHaveClass('nv-num');
    expect(cells.getByText('18 Dec 2026, 11:30 am')).toHaveAttribute(
      'datetime',
      '2026-12-18T06:00:04Z',
    );
    expect(cells.getByText('18 Dec 2026, 1:30 pm')).toBeInTheDocument();
  });

  it('shows a paused source that never ran', () => {
    render(<SourcesTable sources={[cppp]} onToggleStatus={vi.fn()} />);
    const cells = within(row('cppp'));
    expect(cells.getByText('JSON API')).toBeInTheDocument();
    // The status badge and the Next run cell both say Paused.
    expect(cells.getAllByText('Paused')).toHaveLength(2);
    expect(cells.getByText('Never run')).toBeInTheDocument();
    expect(cells.getByText('Never')).toBeInTheDocument();
    expect(cells.queryByText(/found/)).toBeNull();
  });

  it('says Not set when an active source has no next run yet', () => {
    render(
      <SourcesTable sources={[{ ...uktenders, next_run_at: null }]} onToggleStatus={vi.fn()} />,
    );
    expect(screen.getByText('Not set')).toBeInTheDocument();
  });

  it('pauses an active source and resumes a paused one', async () => {
    const user = userEvent.setup();
    const onToggleStatus = vi.fn();
    render(<SourcesTable sources={[uktenders, cppp]} onToggleStatus={onToggleStatus} />);
    await user.click(screen.getByRole('button', { name: 'Pause uktenders' }));
    await user.click(screen.getByRole('button', { name: 'Resume cppp' }));
    expect(onToggleStatus.mock.calls).toEqual([[uktenders], [cppp]]);
  });

  it('shows a spinner on the button whose request is running', () => {
    render(<SourcesTable sources={[uktenders, cppp]} pendingId={3} onToggleStatus={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Pause uktenders' })).toBeDisabled();
    expect(screen.getByText('Pausing…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Resume cppp' })).toBeEnabled();
  });

  it('says Resuming… for a paused source', () => {
    render(<SourcesTable sources={[cppp]} pendingId={4} onToggleStatus={vi.fn()} />);
    expect(screen.getByText('Resuming…')).toBeInTheDocument();
  });

  it('scrolls sideways inside its card, which keeps sr-only text inside it', () => {
    render(<SourcesTable sources={[uktenders]} onToggleStatus={vi.fn()} />);
    const card = screen.getByRole('table').parentElement!;
    expect(card).toHaveClass('relative', 'overflow-x-auto');
  });

  it('keeps headers, dates, URLs and types on one line', () => {
    render(<SourcesTable sources={[uktenders]} onToggleStatus={vi.fn()} />);
    expect(screen.getByRole('columnheader', { name: 'Last success' })).toHaveClass(
      'whitespace-nowrap',
    );
    expect(screen.getByText('18 Dec 2026, 11:30 am')).toHaveClass('whitespace-nowrap');
    expect(screen.getByText('https://uktenders.gov.in')).toHaveClass('whitespace-nowrap');
    expect(screen.getByText('Website')).toHaveClass('whitespace-nowrap');
  });

  it('shows skeleton rows while loading', () => {
    render(<SourcesTable sources={[]} loading onToggleStatus={vi.fn()} />);
    expect(screen.getByRole('table', { name: 'Portal sources' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(screen.getAllByTestId('skeleton')).toHaveLength(5 * 8);
  });
});
