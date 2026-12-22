import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import SourceRunsPage from '@/app/(admin)/admin/sources/[id]/runs/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { adminFixtures, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

let id = '3';
vi.mock('next/navigation', () => ({ useParams: () => ({ id }) }));

beforeEach(() => {
  id = '3';
});

function renderPage() {
  render(
    <QueryProvider>
      <SourceRunsPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

describe('Source runs page', () => {
  it('shows the source name and its runs', async () => {
    renderPage();
    expect(screen.getByRole('link', { name: 'All sources' })).toHaveAttribute(
      'href',
      '/admin/sources',
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Runs of uktenders' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Succeeded')).toBeInTheDocument();
    expect(screen.getByText('4 s')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load more runs' })).toBeNull();
  });

  it('loads more runs with the cursor', async () => {
    server.use(
      http.get(apiUrl('/admin/sources/3/runs'), ({ request }) =>
        new URL(request.url).searchParams.get('cursor') === 'page-2'
          ? HttpResponse.json({
              items: [
                {
                  ...adminFixtures.run,
                  id: 1,
                  status: 'failed',
                  detail: 'error',
                  error: 'Timeout',
                },
              ],
              next_cursor: null,
            })
          : HttpResponse.json({ items: [adminFixtures.run], next_cursor: 'page-2' }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Load more runs' }));
    expect(await screen.findByText('Timeout')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'Load more runs' })).toBeNull();
  });

  it('explains a source with no runs yet', async () => {
    server.use(
      http.get(apiUrl('/admin/sources/3/runs'), () =>
        HttpResponse.json({ items: [], next_cursor: null }),
      ),
    );
    renderPage();
    expect(await screen.findByRole('heading', { name: 'No runs yet' })).toBeInTheDocument();
  });

  it('says the source was not found on a 404', async () => {
    id = '99';
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Source not found' })).toBeInTheDocument();
    expect(screen.getByText("We couldn't find what you were looking for.")).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Collection runs' })).toBeInTheDocument();
  });

  it('does not ask the backend for an id that is not a number', () => {
    id = 'abc';
    renderPage();
    expect(screen.getByRole('heading', { name: 'Source not found' })).toBeInTheDocument();
  });

  it('shows other errors with Try again', async () => {
    let calls = 0;
    server.use(
      http.get(apiUrl('/admin/sources/3/runs'), () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(errors.forbidden, { status: 403 })
          : HttpResponse.json({ items: [adminFixtures.run], next_cursor: null });
      }),
    );
    const user = renderPage();
    expect(await screen.findByText("You don't have access to this page.")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Succeeded')).toBeInTheDocument();
  });
});
