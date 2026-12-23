import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import DashboardPage from '@/app/(user)/dashboard/page';
import type { Recommendation } from '@/features/recommendations';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const replace = vi.fn();
let search = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(search),
}));

const tender = (id: number): Recommendation => ({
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
  saved: false,
  feedback: null,
});

let requests: string[];

/** Two pages; tender 2 is on both, as when the feed changes between two requests. */
function serveFeed() {
  server.use(
    http.get(apiUrl('/recommendations'), ({ request }) => {
      const url = new URL(request.url);
      requests.push(url.search);
      return url.searchParams.get('cursor')
        ? HttpResponse.json({ items: [tender(2), tender(3)], next_cursor: null })
        : HttpResponse.json({ items: [tender(1), tender(2)], next_cursor: 'abc' });
    }),
  );
}

beforeEach(() => {
  replace.mockClear();
  search = '';
  requests = [];
  serveFeed();
});
afterEach(() => vi.unstubAllGlobals());

function renderPage() {
  render(
    <QueryProvider>
      <DashboardPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

describe('Dashboard page', () => {
  it('shows skeletons, then the tenders, and loads more without repeating one', async () => {
    const user = renderPage();
    expect(screen.getByRole('status', { name: 'Loading tenders' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Tender 1' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Load more tenders' }));
    expect(await screen.findByRole('link', { name: 'Tender 3' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'Load more tenders' })).not.toBeInTheDocument();
    expect(requests).toEqual(['?limit=20', '?limit=20&cursor=abc']);
  });

  it('loads the next page when the end of the list is near', async () => {
    let reachEnd: (() => void) | undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          reachEnd = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    renderPage();
    await screen.findByRole('link', { name: 'Tender 1' });
    await waitFor(() => expect(reachEnd).toBeDefined());
    act(() => reachEnd!());
    expect(await screen.findByRole('link', { name: 'Tender 3' })).toBeInTheDocument();
  });

  it('sends the filters of the URL and puts new ones in it', async () => {
    search = 'state=UK';
    const user = renderPage();
    await screen.findByRole('link', { name: 'Tender 1' });
    expect(requests).toEqual(['?state=UK&limit=20']);
    await user.type(screen.getByRole('textbox', { name: 'Maximum value (Rs)' }), '5,00,00,000');
    await user.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(replace).toHaveBeenCalledWith('/dashboard?state=UK&max_value=50000000', {
      scroll: false,
    });
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(replace).toHaveBeenLastCalledWith('/dashboard', { scroll: false });
  });

  it('refuses filters that make no sense', async () => {
    const user = renderPage();
    const min = screen.getByRole('textbox', { name: 'Minimum value (Rs)' });
    const max = screen.getByRole('textbox', { name: 'Maximum value (Rs)' });
    await user.type(min, '500');
    await user.type(max, '100');
    await user.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(min).toHaveAccessibleDescription("Minimum value can't be more than maximum value.");
    await user.clear(max);
    await user.type(max, '5 crore');
    await user.click(screen.getByRole('button', { name: 'Apply filters' }));
    expect(max).toHaveAccessibleDescription('Enter a number, for example 50000000.');
    expect(replace).not.toHaveBeenCalled();
  });

  it('explains an empty list', async () => {
    server.use(
      http.get(apiUrl('/recommendations'), () =>
        HttpResponse.json({ items: [], next_cursor: null }),
      ),
    );
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'No matching tenders yet' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Describe your business' })).toHaveAttribute(
      'href',
      '/onboarding',
    );
  });

  it('offers all tenders when the filters match nothing', async () => {
    search = 'state=GA';
    server.use(
      http.get(apiUrl('/recommendations'), () =>
        HttpResponse.json({ items: [], next_cursor: null }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Show all tenders' }));
    expect(replace).toHaveBeenCalledWith('/dashboard', { scroll: false });
  });

  it('shows the backend message and tries again', async () => {
    const message = 'limit must be between 1 and 50.';
    server.use(
      http.get(apiUrl('/recommendations'), () =>
        HttpResponse.json(errorBody('VALIDATION_ERROR', message), { status: 422 }),
      ),
    );
    const user = renderPage();
    expect(await screen.findByText(message)).toBeInTheDocument();
    serveFeed();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Tender 1' })).toBeInTheDocument();
  });

  it('keeps the list when the next page fails', async () => {
    const user = renderPage();
    await screen.findByRole('link', { name: 'Tender 1' });
    server.use(
      http.get(apiUrl('/recommendations'), () =>
        HttpResponse.json(errorBody('VALIDATION_ERROR', 'cursor is not valid.'), { status: 422 }),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Load more tenders' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('cursor is not valid.');
    expect(screen.getByRole('link', { name: 'Tender 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load more tenders' })).toBeEnabled();
  });

  it('saves a tender at once, and removes it again', async () => {
    const sent: string[] = [];
    server.use(
      http.all(apiUrl('/tenders/:id/save'), ({ request, params }) => {
        sent.push(`${request.method} ${String(params.id)}`);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Save tender: Tender 1' }));
    await user.click(await screen.findByRole('button', { name: 'Remove from saved: Tender 1' }));
    expect(await screen.findByRole('button', { name: 'Save tender: Tender 1' })).toBeEnabled();
    await waitFor(() => expect(sent).toEqual(['PUT 1', 'DELETE 1']));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('puts the card back when saving fails, and can retry', async () => {
    let fail = true;
    server.use(
      http.put(apiUrl('/tenders/:id/save'), () =>
        fail
          ? HttpResponse.json(errors.tenderNotFound, { status: 404 })
          : new HttpResponse(null, { status: 204 }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Save tender: Tender 1' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.tenderNotFound.error.message);
    expect(screen.getByRole('button', { name: 'Save tender: Tender 1' })).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByRole('button', { name: 'Remove from saved: Tender 1' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  /** Answers POST /feedback; `fail` decides per request. */
  function serveFeedback(fail: () => boolean = () => false) {
    const sent: unknown[] = [];
    server.use(
      http.post(apiUrl('/feedback'), async ({ request }) => {
        const body = (await request.json()) as { tender_id: number; relevant: boolean };
        sent.push(body);
        return fail()
          ? HttpResponse.json(errors.tenderNotFound, { status: 404 })
          : HttpResponse.json(
              {
                tender_id: body.tender_id,
                relevant: body.relevant,
                recorded_at: '2026-12-18T07:02:11Z',
              },
              { status: 201 },
            );
      }),
    );
    return sent;
  }
  const card = async (title: string) =>
    within(await screen.findByRole('group', { name: `Feedback on ${title}` }));

  it('sends Not relevant, then the reason, and keeps the card on screen', async () => {
    const sent = serveFeedback();
    const user = renderPage();
    const first = await card('Tender 1');
    await user.click(first.getByRole('button', { name: 'Not relevant' }));
    expect(first.getByRole('button', { name: 'Not relevant', pressed: true })).toBeInTheDocument();
    await user.click(first.getByRole('button', { name: 'Wrong location' }));
    expect(await screen.findByText('Thanks, you will see fewer tenders like this.')).toBeVisible();
    expect(sent).toEqual([
      { tender_id: 1, relevant: false },
      { tender_id: 1, relevant: false, reason: 'wrong_area' },
    ]);
    expect(
      first.getByRole('button', { name: 'Wrong location', pressed: true }),
    ).toBeInTheDocument();
    expect(requests).toHaveLength(1);
    // Only that card changed.
    const second = await card('Tender 2');
    expect(second.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
  });

  it('goes back to the last accepted answer when feedback fails, and can retry', async () => {
    let failing = false;
    serveFeedback(() => failing);
    const user = renderPage();
    const first = await card('Tender 1');
    await user.click(first.getByRole('button', { name: 'Relevant' }));
    expect(await screen.findByText('Thanks, you will see more tenders like this.')).toBeVisible();
    failing = true;
    await user.click(first.getByRole('button', { name: 'Not relevant' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.tenderNotFound.error.message);
    expect(
      await first.findByRole('button', { name: 'Relevant', pressed: true }),
    ).toBeInTheDocument();
    failing = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await first.findByRole('button', { name: 'Not relevant', pressed: true }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps a newer answer on screen when older ones fail', async () => {
    let calls = 0;
    const sent = serveFeedback(() => ++calls <= 2);
    const user = renderPage();
    const first = await card('Tender 1');
    // The newest answer is the same as the first: it must still not be taken for the failed one.
    await user.click(first.getByRole('button', { name: 'Relevant' }));
    await user.click(first.getByRole('button', { name: 'Not relevant' }));
    await user.click(first.getByRole('button', { name: 'Relevant' }));
    await waitFor(() => expect(sent).toHaveLength(3));
    expect(await screen.findByText('Thanks, you will see more tenders like this.')).toBeVisible();
    expect(first.getByRole('button', { name: 'Relevant', pressed: true })).toBeInTheDocument();
  });
});
