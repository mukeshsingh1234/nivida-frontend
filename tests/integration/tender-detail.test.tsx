import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import TenderPage from '@/app/(user)/tenders/[id]/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errors, tenderFixtures } from '../mocks/fixtures';
import { server } from '../mocks/server';

let id = '90412';
vi.mock('next/navigation', () => ({ useParams: () => ({ id }) }));

beforeEach(() => {
  id = '90412';
});

function renderPage() {
  render(
    <QueryProvider>
      <TenderPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

describe('Tender page', () => {
  it('shows skeletons, then the tender with its AI fields, documents and changes', async () => {
    renderPage();
    expect(screen.getByRole('status', { name: 'Loading the tender' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: tenderFixtures.tender.title }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Loading the tender')).not.toBeInTheDocument();
    expect(screen.getByText('Rs 24.50 lakh')).toBeInTheDocument();
    expect(screen.getByText('Site visit is mandatory')).toBeInTheDocument();
    expect(screen.getByText('Amended')).toBeInTheDocument();
    expect(screen.getByText('Verify')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Download NIT\.pdf/ })).toBeInTheDocument();
    const changes = screen.getByRole('heading', { name: 'Changes' }).parentElement!;
    expect(within(changes).getByText('closing date moved to 6 Jan')).toBeInTheDocument();
  });

  it('shows the locked state from the API', async () => {
    server.use(
      http.get(apiUrl('/tenders/90412'), () =>
        HttpResponse.json({
          ...tenderFixtures.tender,
          documents: [
            { name: 'BOQ.pdf', url: 'https://uktenders.gov.in/boq.pdf', protection: 'protected' },
          ],
        }),
      ),
    );
    renderPage();
    expect(await screen.findByText('Documents locked')).toBeInTheDocument();
    expect(screen.getByText('Password protected')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
  });

  it('shows "Tender not found" with the backend message on TENDER_NOT_FOUND', async () => {
    id = '7';
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Tender not found' })).toBeInTheDocument();
    expect(screen.getByText(errors.tenderNotFound.error.message)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to dashboard' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
  });

  it('shows "Tender not found" for an id that is not a number, without a request', async () => {
    id = 'abc';
    let calls = 0;
    server.use(
      http.get(apiUrl('/tenders/:id'), () => {
        calls += 1;
        return HttpResponse.json(tenderFixtures.tender);
      }),
    );
    renderPage();
    expect(screen.getByRole('heading', { name: 'Tender not found' })).toBeInTheDocument();
    expect(screen.getByText("This tender doesn't exist or was removed.")).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it('offers Try again after a server error and loads the tender on retry', async () => {
    let fail = true;
    server.use(
      http.get(apiUrl('/tenders/90412'), () =>
        fail
          ? HttpResponse.json(errors.internal, { status: 500 })
          : HttpResponse.json(tenderFixtures.tender),
      ),
    );
    const user = renderPage();
    expect(
      await screen.findByRole(
        'heading',
        { name: 'Could not load the tender' },
        { timeout: 15_000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(errors.internal.error.message)).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: tenderFixtures.tender.title }),
    ).toBeInTheDocument();
  }, 20_000);

  it('sends feedback, and puts it back with Retry when it fails', async () => {
    let fail = true;
    const sent: unknown[] = [];
    server.use(
      http.post(apiUrl('/feedback'), async ({ request }) => {
        sent.push(await request.json());
        return fail
          ? HttpResponse.json(errors.tenderNotFound, { status: 404 })
          : HttpResponse.json(
              { tender_id: 90412, relevant: true, recorded_at: '2026-12-18T07:02:11Z' },
              { status: 201 },
            );
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Relevant' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.tenderNotFound.error.message);
    expect(
      await screen.findByRole('button', { name: 'Relevant', pressed: false }),
    ).toBeInTheDocument();
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Thanks, you will see more tenders like this.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Relevant', pressed: true })).toBeInTheDocument();
    expect(sent).toEqual(Array(2).fill({ tender_id: 90412, relevant: true }));
  });

  it('shows the earlier answer, and saves the tender', async () => {
    const calls: string[] = [];
    server.use(
      http.get(apiUrl('/tenders/90412'), () =>
        HttpResponse.json({
          ...tenderFixtures.tender,
          feedback: { relevant: false, reason: 'too_big' },
        }),
      ),
      http.all(apiUrl('/tenders/90412/save'), ({ request }) => {
        calls.push(request.method);
        return calls.length === 1
          ? new HttpResponse(null, { status: 204 })
          : HttpResponse.json(errors.tenderNotFound, { status: 404 });
      }),
    );
    const user = renderPage();
    expect(
      await screen.findByRole('button', { name: 'Not relevant', pressed: true }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Value too high', pressed: true }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Save tender/ }));
    // The second request fails: the tender stays saved.
    await user.click(await screen.findByRole('button', { name: /^Remove from saved/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.tenderNotFound.error.message);
    expect(await screen.findByRole('button', { name: /^Remove from saved/ })).toBeInTheDocument();
    expect(calls).toEqual(['PUT', 'DELETE']);
  });
});
