import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import ProfilePage from '@/app/(user)/settings/profile/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { authFixtures, errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const profile = {
  description: 'We are a Class A civil contractor in Dehradun doing road and building work.',
  states: ['UK', 'UP'],
  min_value: 1_000_000,
  max_value: 50_000_000,
  types: ['tender'],
  updated_at: '2026-12-18T06:15:00Z',
};
let sent: unknown[];

beforeEach(() => {
  sent = [];
  server.use(
    http.get(apiUrl('/me/business_profile'), () => HttpResponse.json(profile)),
    http.put(apiUrl('/me/business_profile'), async ({ request }) => {
      const body = (await request.json()) as object;
      sent.push(body);
      return HttpResponse.json({ ...profile, ...body });
    }),
    http.patch(apiUrl('/me'), async ({ request }) => {
      const body = (await request.json()) as object;
      sent.push(body);
      return HttpResponse.json({ ...authFixtures.me, ...body });
    }),
  );
});

function renderPage() {
  render(
    <QueryProvider>
      <ProfilePage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

// 40 checkboxes: slower than the default 5 seconds on a busy machine.
describe('Settings profile page', { timeout: 20_000 }, () => {
  it('starts from the saved profile and saves a change', async () => {
    const user = renderPage();
    const max = await screen.findByRole('textbox', { name: 'Maximum tender value (Rs)' });
    expect(screen.getByRole('textbox', { name: 'Your business' })).toHaveValue(profile.description);
    expect(screen.getByRole('checkbox', { name: 'Uttar Pradesh' })).toBeChecked();
    expect(max).toHaveValue('50000000');
    // An example would replace the saved paragraph.
    expect(screen.queryByRole('button', { name: 'Civil contractor' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Uttar Pradesh' }));
    await user.clear(max);
    await user.click(screen.getByRole('button', { name: 'Save business' }));
    expect(await screen.findByText(/^Business saved\./)).toBeInTheDocument();
    expect(sent).toEqual([
      {
        description: profile.description,
        states: ['UK'],
        types: ['tender'],
        min_value: 1_000_000,
      },
    ]);
  });

  it('shows an empty form with examples when there is no profile yet', async () => {
    server.use(
      http.get(apiUrl('/me/business_profile'), () =>
        HttpResponse.json(errors.notFound, { status: 404 }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Civil contractor' }));
    await user.click(screen.getByRole('button', { name: 'Save business' }));
    expect(await screen.findByText('Pick at least one state.')).toBeInTheDocument();
    expect(sent).toEqual([]);
  });

  it('puts a backend message under its field', async () => {
    const message = 'Write about your own business.';
    server.use(
      http.put(apiUrl('/me/business_profile'), () =>
        HttpResponse.json(
          errorBody('VALIDATION_ERROR', 'Some fields are not valid.', [
            { field: 'description', message },
          ]),
          { status: 422 },
        ),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Save business' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your business' })).toHaveAccessibleDescription(
      message,
    );
  });

  it('saves the account, and clears a field left empty', async () => {
    const user = renderPage();
    const name = await screen.findByRole('textbox', { name: 'Name' });
    const phone = screen.getByRole('textbox', { name: 'Mobile number' });
    expect(name).toHaveValue('Rakesh Sharma');
    await user.clear(phone);
    await user.type(phone, '12345');
    await user.click(screen.getByRole('button', { name: 'Save account' }));
    expect(await screen.findByText('Enter a 10-digit mobile number.')).toBeInTheDocument();
    await user.clear(phone);
    await user.type(phone, '98765 43211');
    await user.clear(name);
    await user.click(screen.getByRole('button', { name: 'Save account' }));
    expect(await screen.findByText('Account saved.')).toBeInTheDocument();
    expect(sent).toEqual([{ name: null, phone: '+919876543211' }]);
  });

  it('shows a number that is taken under the field', async () => {
    const message = 'This mobile number is already used by another account.';
    server.use(
      http.patch(apiUrl('/me'), () =>
        HttpResponse.json(errorBody('PHONE_TAKEN', message), { status: 409 }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Save account' }));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Mobile number' })).toHaveAccessibleDescription(
      message,
    );
  });

  it('says why the details did not load, and tries again', async () => {
    server.use(
      http.get(
        apiUrl('/me/business_profile'),
        () => HttpResponse.json(errors.forbidden, { status: 403 }),
        { once: true },
      ),
    );
    const user = renderPage();
    expect(await screen.findByText(errors.forbidden.error.message)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('textbox', { name: 'Your business' })).toBeInTheDocument();
  });
});
