import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { formatDuration, RunsTable, type RunRow } from './RunsTable';

const okRun: RunRow = {
  id: 7781,
  started_at: '2026-12-18T06:00:00Z',
  finished_at: '2026-12-18T06:00:04Z',
  status: 'ok',
  detail: 'ok',
  found: 41,
  new: 6,
  error: null,
};

const blockedRun: RunRow = {
  id: 7780,
  started_at: '2026-12-18T04:00:00Z',
  finished_at: '2026-12-18T04:01:05Z',
  status: 'blocked',
  detail: 'captcha',
  found: 0,
  new: 0,
  error: 'Captcha page instead of the tender list',
};

describe('RunsTable', () => {
  it('shows each run newest first with its numbers', () => {
    render(<RunsTable runs={[okRun, blockedRun]} onLoadMore={vi.fn()} />);
    const [, first, second] = screen.getAllByRole('row');
    const ok = within(first!);
    expect(ok.getByText('18 Dec 2026, 11:30 am')).toHaveAttribute('datetime', okRun.started_at);
    expect(ok.getByText('4 s')).toHaveClass('nv-num');
    expect(ok.getByText('Succeeded')).toBeInTheDocument();
    expect(ok.getByText('OK')).toBeInTheDocument();
    expect(ok.getByText('41')).toHaveClass('text-right');
    expect(ok.getAllByText('–')).toHaveLength(1);

    const blocked = within(second!);
    expect(blocked.getByText('1 min 5 s')).toBeInTheDocument();
    expect(blocked.getByText('Blocked')).toBeInTheDocument();
    expect(blocked.getByText('Captcha')).toBeInTheDocument();
    const error = blocked.getByText('Captcha page instead of the tender list');
    expect(error).toHaveClass('w-max', 'max-w-sm');
    expect(error.parentElement).toHaveClass('text-danger');
  });

  it('shows a dash for no detail and the raw value for an unknown one', () => {
    render(
      <RunsTable
        runs={[
          { ...okRun, id: 1, detail: null },
          { ...okRun, id: 2, detail: 'something_new' },
        ]}
        onLoadMore={vi.fn()}
      />,
    );
    expect(screen.getAllByText('–')).toHaveLength(3);
    expect(screen.getByText('something_new')).toBeInTheDocument();
  });

  it('loads more runs while there are more pages', async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const { rerender } = render(<RunsTable runs={[okRun]} hasMore onLoadMore={onLoadMore} />);
    await user.click(screen.getByRole('button', { name: 'Load more runs' }));
    expect(onLoadMore).toHaveBeenCalledOnce();

    rerender(<RunsTable runs={[okRun]} hasMore loadingMore onLoadMore={onLoadMore} />);
    expect(screen.getByRole('button', { name: /Loading…/ })).toBeDisabled();

    rerender(<RunsTable runs={[okRun]} onLoadMore={onLoadMore} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows skeleton rows and no Load more while loading', () => {
    render(<RunsTable runs={[]} loading hasMore onLoadMore={vi.fn()} />);
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByTestId('skeleton')).toHaveLength(5 * 7);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('formatDuration', () => {
  it.each([
    ['2026-12-18T06:00:00Z', '2026-12-18T06:00:04Z', '4 s'],
    ['2026-12-18T06:00:00Z', '2026-12-18T06:02:00Z', '2 min'],
    ['2026-12-18T06:00:00Z', '2026-12-18T06:01:05Z', '1 min 5 s'],
    ['2026-12-18T06:00:05Z', '2026-12-18T06:00:00Z', '0 s'],
  ])('%s to %s is %s', (start, end, text) => {
    expect(formatDuration(start, end)).toBe(text);
  });
});
