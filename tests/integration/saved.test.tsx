import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import SavedPage from '@/app/(user)/saved/page';
import type { Recommendation } from '@/features/recommendations';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const tender = (id: number, over: Partial<Recommendation> = {}): Recommendation => ({
  tender_id: id,
  title: `Tender ${id}`,
  department: 'PWD Uttarakhand',
  state: 'UK',
  value: 2450000,
  closing_at: '2027-01-06T11:00:00Z',
  status: 'open',
  score: 0.87,
  reasons: ['road work'],
  documents_locked: false,
  saved: true,
  feedback: null,
  ...over,
});

let requests: string[];
beforeEach(() => {
  requests = [];
});

function serve(...pages: Recommendation[][]) {
  server.use(
    http.get(apiUrl('/recommendations'), ({ request }) => {
      const url = new URL(request.url);
      requests.push(url.search);
      const page = Number(url.searchParams.get('cursor') ?? 0);
      return HttpResponse.json({
        items: pages[page],
        next_cursor: page + 1 < pages.length ? String(page + 1) : null,
      });
    }),
  );
}

function renderPage() {
  render(
    <QueryProvider>
      <SavedPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

describe('Saved page', () => {
  it('lists the saved tenders with the earlier answer, and loads more', async () => {
    serve(
      [tender(1, { feedback: { relevant: true, reason: null } })],
      [tender(2, { status: 'closed', score: 0, reasons: [] })],
    );
    const user = renderPage();
    expect(await screen.findByRole('link', { name: 'Tender 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Relevant', pressed: true })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Load more tenders' }));
    expect(await screen.findByRole('link', { name: 'Tender 2' })).toBeInTheDocument();
    expect(screen.getByText('Closed')).toBeInTheDocument();
    expect(requests).toEqual(['?saved=true&limit=20', '?saved=true&limit=20&cursor=1']);
  });

  it('keeps a tender that was taken out on screen, so it can be saved again', async () => {
    serve([tender(1)]);
    const calls: string[] = [];
    server.use(
      http.all(apiUrl('/tenders/1/save'), ({ request }) => {
        calls.push(request.method);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: /^Remove from saved/ }));
    await user.click(await screen.findByRole('button', { name: /^Save tender/ }));
    expect(await screen.findByRole('button', { name: /^Remove from saved/ })).toBeInTheDocument();
    expect(calls).toEqual(['DELETE', 'PUT']);
  });

  it('explains an empty list', async () => {
    serve([]);
    renderPage();
    expect(await screen.findByRole('heading', { name: 'No saved tenders' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See your tenders' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });

  it('offers Try again after an error', async () => {
    server.use(
      http.get(apiUrl('/recommendations'), () =>
        HttpResponse.json(errors.forbidden, { status: 403 }),
      ),
    );
    const user = renderPage();
    expect(await screen.findByText(errors.forbidden.error.message)).toBeInTheDocument();
    serve([tender(1)]);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Tender 1' })).toBeInTheDocument();
  });
});
