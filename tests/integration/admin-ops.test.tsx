import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';

import FailedJobsPage from '@/app/(admin)/admin/dlq/page';
import MetricsPage from '@/app/(admin)/admin/metrics/page';
import type { AdminMetrics, FailedJob } from '@/features/admin';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

function renderPage(page: ReactElement) {
  render(<QueryProvider>{page}</QueryProvider>);
  return userEvent.setup();
}

describe('Failed jobs page', () => {
  const job = (id: number): FailedJob => ({
    id,
    topic: 'match.found',
    attempts: 5,
    last_error: 'WhatsApp 131026: message undeliverable',
    failed_at: '2026-12-18T05:41:00Z',
  });
  const notDead = 'Only failed jobs can be replayed.';
  let jobs: FailedJob[];
  let replayed: number[];
  /** Status the backend answers for a job instead of 202. */
  let refuse: Record<number, number>;

  beforeEach(() => {
    jobs = [job(1), job(2), job(3)];
    replayed = [];
    refuse = {};
    server.use(
      http.get(apiUrl('/admin/dlq'), () => HttpResponse.json({ items: jobs })),
      http.post(apiUrl('/admin/dlq/:id/replay'), ({ params }) => {
        const id = Number(params.id);
        replayed.push(id);
        const status = refuse[id];
        if (status === 409) {
          return HttpResponse.json(errorBody('JOB_NOT_DEAD', notDead), { status });
        }
        if (status) return HttpResponse.json(errors.internal, { status });
        jobs = jobs.filter((item) => item.id !== id);
        return HttpResponse.json({ id, status: 'pending' }, { status: 202 });
      }),
    );
  });
  const rows = () => screen.getAllByRole('button', { name: /^Replay: match\.found/ });

  it('replays one job and takes it off the list', async () => {
    const user = renderPage(<FailedJobsPage />);
    const row = (await screen.findByText('No. 2')).closest('tr')!;
    expect(within(row).getByText(/131026/)).toBeInTheDocument();
    expect(within(row).getByText('18 Dec 2026, 11:11 am')).toBeInTheDocument();
    await user.click(within(row).getByRole('button'));
    expect(await screen.findByText('Job is back in the queue.')).toBeInTheDocument();
    expect(replayed).toEqual([2]);
    await waitFor(() => expect(rows()).toHaveLength(2));
  });

  it('replays all after a second tap, past a job the backend refuses', async () => {
    refuse = { 1: 409 };
    const user = renderPage(<FailedJobsPage />);
    await user.click(await screen.findByRole('button', { name: 'Replay all 3' }));
    expect(replayed).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Replay all jobs' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(notDead);
    expect(replayed).toEqual([1, 2, 3]);
    await waitFor(() => expect(rows()).toHaveLength(1));
  });

  it('stops replaying when the server fails', async () => {
    refuse = { 1: 500 };
    const user = renderPage(<FailedJobsPage />);
    await user.click(await screen.findByRole('button', { name: 'Replay all 3' }));
    await user.click(screen.getByRole('button', { name: 'Replay all jobs' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.internal.error.message);
    expect(new Set(replayed)).toEqual(new Set([1]));
  });

  it('says when nothing failed', async () => {
    jobs = [];
    renderPage(<FailedJobsPage />);
    expect(await screen.findByRole('heading', { name: 'No failed jobs' })).toBeInTheDocument();
  });

  it('shows why the list did not load, and tries again', async () => {
    server.use(
      http.get(apiUrl('/admin/dlq'), () => HttpResponse.json(errors.forbidden, { status: 403 }), {
        once: true,
      }),
    );
    const user = renderPage(<FailedJobsPage />);
    expect(await screen.findByText(errors.forbidden.error.message)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No. 1')).toBeInTheDocument();
  });
});

describe('Metrics page', () => {
  const metrics: AdminMetrics = {
    users: 214,
    alerts_sent_24h: 1830,
    alert_failure_rate_24h: 0.012,
    queue_pending: 37,
    dead_jobs: 2,
    sources_failing: ['gem'],
    ai_cost_today_rupees: 118.4,
  };
  const tile = (label: string) => within(screen.getByText(label).parentElement!);

  it('says when the AI cost is not measured', async () => {
    server.use(
      http.get(apiUrl('/admin/metrics'), () =>
        HttpResponse.json({ ...metrics, ai_cost_today_rupees: null }),
      ),
    );
    renderPage(<MetricsPage />);
    expect(await screen.findByText('Not measured')).toBeInTheDocument();
  });

  it('shows the numbers and links to what needs a look', async () => {
    server.use(http.get(apiUrl('/admin/metrics'), () => HttpResponse.json(metrics)));
    renderPage(<MetricsPage />);
    expect(await screen.findByText('1,830')).toBeInTheDocument();
    expect(tile('Alerts that failed').getByText('1.2%')).toBeInTheDocument();
    expect(tile('AI cost today').getByText('Rs 118.4')).toBeInTheDocument();
    expect(tile('Sources failing').getByText(/^gem\./)).toBeInTheDocument();
    expect(tile('Failed jobs').getByRole('link')).toHaveAttribute('href', '/admin/dlq');
    expect(screen.getAllByRole('img', { name: 'Needs a look' })).toHaveLength(2);
  });

  it('is calm when nothing is wrong', async () => {
    server.use(
      http.get(apiUrl('/admin/metrics'), () =>
        HttpResponse.json({ ...metrics, dead_jobs: 0, sources_failing: [] }),
      ),
    );
    renderPage(<MetricsPage />);
    expect(await screen.findByText('All sources work.')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Needs a look' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows why it did not load, and tries again', async () => {
    server.use(
      http.get(
        apiUrl('/admin/metrics'),
        () => HttpResponse.json(errors.forbidden, { status: 403 }),
        { once: true },
      ),
      http.get(apiUrl('/admin/metrics'), () => HttpResponse.json(metrics)),
    );
    const user = renderPage(<MetricsPage />);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('1,830')).toBeInTheDocument();
  });
});
