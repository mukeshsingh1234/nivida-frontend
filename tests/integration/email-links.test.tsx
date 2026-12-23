import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import FeedbackLinkPage from '@/app/(public)/(links)/f/[token]/page';
import UnsubscribePage from '@/app/(public)/(links)/u/[token]/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const TOKEN = 'eyJ1Ijo4MTJ9.x9Fk';
vi.mock('next/navigation', () => ({ useParams: () => ({ token: 'eyJ1Ijo4MTJ9.x9Fk' }) }));

function renderPage(page: ReactElement) {
  render(<QueryProvider>{page}</QueryProvider>);
  return userEvent.setup();
}

describe('Feedback link page', () => {
  it('sends the answer only after a tap, then links to the tender', async () => {
    const message = 'Thanks, we will show you more tenders like this.';
    const tokens: unknown[] = [];
    server.use(
      http.post(apiUrl('/f/:token'), ({ params }) => {
        tokens.push(params.token);
        return HttpResponse.json({ message, tender_id: 90412 });
      }),
    );
    const user = renderPage(<FeedbackLinkPage />);
    const save = screen.getByRole('button', { name: 'Save my answer' });
    expect(tokens).toEqual([]);
    await user.click(save);
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(tokens).toEqual([TOKEN]);
    expect(screen.getByRole('link', { name: 'Open the tender' })).toHaveAttribute(
      'href',
      '/tenders/90412',
    );
  });

  it('explains an expired link, and lets other errors be tried again', async () => {
    const expired = 'This link has expired. Open the tender in Nivida to give feedback.';
    // The first handler answers once, the next one after it.
    server.use(
      http.post(apiUrl('/f/:token'), () => HttpResponse.json(errors.forbidden, { status: 403 }), {
        once: true,
      }),
      http.post(apiUrl('/f/:token'), () =>
        HttpResponse.json(errorBody('FEEDBACK_LINK_INVALID', expired), { status: 410 }),
      ),
    );
    const user = renderPage(<FeedbackLinkPage />);
    await user.click(screen.getByRole('button', { name: 'Save my answer' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.forbidden.error.message);
    await user.click(screen.getByRole('button', { name: 'Save my answer' }));
    expect(await screen.findByText(expired)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('Unsubscribe page', () => {
  const serveInfo = (already_unsubscribed = false) =>
    server.use(
      http.get(apiUrl('/u/:token'), () =>
        HttpResponse.json({
          channel: { type: 'email', address: 'o***@sharmabuilders.in' },
          already_unsubscribed,
        }),
      ),
    );
  const stopped = "You won't get Nivida alerts on this email any more.";

  it.each([
    ['Stop alerts on this email', 'channel'],
    ['Stop all alerts', 'all'],
  ])('"%s" sends the scope %s', async (label, scope) => {
    serveInfo();
    const sent: unknown[] = [];
    server.use(
      http.post(apiUrl('/u/:token'), async ({ request }) => {
        sent.push(await request.json());
        return HttpResponse.json({ message: stopped });
      }),
    );
    const user = renderPage(<UnsubscribePage />);
    expect(await screen.findByText(/o\*\*\*@sharmabuilders\.in/)).toBeInTheDocument();
    expect(sent).toEqual([]);
    await user.click(screen.getByRole('button', { name: label }));
    expect(await screen.findByText(stopped)).toBeInTheDocument();
    expect(sent).toEqual([{ scope }]);
    expect(screen.getByRole('link', { name: 'Open Settings' })).toHaveAttribute(
      'href',
      '/settings',
    );
  });

  it('says when alerts are off already', async () => {
    serveInfo(true);
    renderPage(<UnsubscribePage />);
    expect(
      await screen.findByRole('heading', { name: 'Alerts are already off' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /on this email/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Stop all alerts' })).toBeEnabled();
  });

  it('keeps the choices when stopping fails', async () => {
    serveInfo();
    server.use(
      http.post(apiUrl('/u/:token'), () => HttpResponse.json(errors.forbidden, { status: 403 })),
    );
    const user = renderPage(<UnsubscribePage />);
    await user.click(await screen.findByRole('button', { name: 'Stop all alerts' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.forbidden.error.message);
    expect(screen.getByRole('button', { name: 'Stop all alerts' })).toBeEnabled();
  });

  it('explains a link that is not valid', async () => {
    const message = 'This unsubscribe link is not valid. You can turn off alerts in Settings.';
    server.use(
      http.get(apiUrl('/u/:token'), () =>
        HttpResponse.json(errorBody('UNSUBSCRIBE_LINK_INVALID', message), { status: 400 }),
      ),
    );
    renderPage(<UnsubscribePage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByRole('link', { name: 'Open Settings' })).toBeInTheDocument();
  });

  it('tries again after another error', async () => {
    serveInfo();
    server.use(
      http.get(apiUrl('/u/:token'), () => HttpResponse.json(errors.forbidden, { status: 403 }), {
        once: true,
      }),
    );
    const user = renderPage(<UnsubscribePage />);
    await user.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: 'Stop all alerts' })).toBeInTheDocument();
  });
});
