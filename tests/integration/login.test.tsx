import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LoginPage from '@/app/(public)/login/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { authFixtures, errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const replace = vi.fn();
let search = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => search,
}));

beforeEach(() => {
  replace.mockClear();
  search = new URLSearchParams();
});

function renderPage() {
  render(
    <QueryProvider>
      <LoginPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

async function sendCode(
  user: ReturnType<typeof userEvent.setup>,
  email = 'Owner@SharmaBuilders.in',
) {
  await user.type(screen.getByRole('textbox', { name: 'Email' }), email);
  await user.click(screen.getByRole('button', { name: 'Send code' }));
  return screen.findByRole('textbox', { name: '6-digit code' });
}

describe('Login page', () => {
  it('signs a returning user in and goes back to the page in ?next=', async () => {
    search = new URLSearchParams({ next: '/tenders/42' });
    const sent: unknown[] = [];
    server.use(
      http.post(apiUrl('/auth/otp/verify'), async ({ request }) => {
        sent.push(await request.json());
        return HttpResponse.json(authFixtures.verified);
      }),
    );
    const user = renderPage();

    const code = await sendCode(user);
    expect(screen.getByRole('status')).toHaveTextContent(authFixtures.otpRequested.message);
    expect(
      screen.getByText('Enter the 6-digit code sent to owner@sharmabuilders.in.'),
    ).toBeInTheDocument();

    await user.type(code, authFixtures.validCode);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/tenders/42'));
    expect(sent).toEqual([{ email: 'owner@sharmabuilders.in', code: authFixtures.validCode }]);
  });

  it('opens onboarding for a new user', async () => {
    server.use(
      http.post(apiUrl('/auth/otp/verify'), () =>
        HttpResponse.json({ ...authFixtures.verified, is_new: true }),
      ),
    );
    const user = renderPage();
    await user.type(await sendCode(user), authFixtures.validCode);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/onboarding'));
  });

  it('checks the email before sending anything', async () => {
    let requested = false;
    server.use(
      http.post(apiUrl('/auth/otp/request'), () => {
        requested = true;
        return HttpResponse.json(authFixtures.otpRequested, { status: 202 });
      }),
    );
    const user = renderPage();
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'owner');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(requested).toBe(false);
  });

  it('shows a backend 422 under the email field', async () => {
    server.use(
      http.post(apiUrl('/auth/otp/request'), () =>
        HttpResponse.json(errors.validation, { status: 422 }),
      ),
    );
    const user = renderPage();
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'owner@sharmabuilders.in');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription(
        'Enter a valid email address.',
      ),
    );
  });

  it('shows the rate limit message as it is', async () => {
    server.use(
      http.post(apiUrl('/auth/otp/request'), () =>
        HttpResponse.json(errors.otpRateLimited, { status: 429 }),
      ),
    );
    const user = renderPage();
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'owner@sharmabuilders.in');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many codes requested. Try again after an hour.',
    );
  });

  it('shows a wrong code under the code field and stays on the page', async () => {
    const user = renderPage();
    await user.type(await sendCode(user), '000000');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: '6-digit code' })).toHaveAccessibleDescription(
        'The code is wrong or has expired. Request a new one.',
      ),
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it('checks the code is 6 digits before sending it', async () => {
    const user = renderPage();
    await user.type(await sendCode(user), '123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('The code must be 6 digits.')).toBeInTheDocument();
  });

  it('shows OTP_LOCKED above the form', async () => {
    server.use(
      http.post(apiUrl('/auth/otp/verify'), () =>
        HttpResponse.json(errors.otpLocked, { status: 429 }),
      ),
    );
    const user = renderPage();
    await user.type(await sendCode(user), '111111');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many wrong codes. Try again in 15 minutes.',
    );
  });

  it('sends a new code and clears the old error', async () => {
    let requests = 0;
    server.use(
      http.post(apiUrl('/auth/otp/request'), () => {
        requests += 1;
        return HttpResponse.json(authFixtures.otpRequested, { status: 202 });
      }),
    );
    const user = renderPage();
    await user.type(await sendCode(user), '000000');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await screen.findByText('The code is wrong or has expired. Request a new one.');

    await user.click(screen.getByRole('button', { name: 'Send a new code' }));
    await waitFor(() => expect(requests).toBe(2));
    expect(screen.queryByText('The code is wrong or has expired. Request a new one.')).toBeNull();
    expect(screen.getByRole('textbox', { name: '6-digit code' })).toHaveValue('');
  });

  it('shows a resend failure above the form', async () => {
    const user = renderPage();
    await sendCode(user);
    server.use(
      http.post(apiUrl('/auth/otp/request'), () =>
        HttpResponse.json(
          errorBody('RATE_LIMITED', 'Too many codes requested. Try again after an hour.'),
          {
            status: 429,
          },
        ),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Send a new code' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Too many codes requested. Try again after an hour.',
    );
  });

  it('goes back to the email step with Use another email', async () => {
    const user = renderPage();
    await sendCode(user);
    await user.click(screen.getByRole('button', { name: 'Use another email' }));
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue('Owner@SharmaBuilders.in');
    expect(screen.queryByRole('status')).toBeNull();
  });
});
