import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import OnboardingPage from '@/app/(user)/onboarding/page';
import { DESCRIPTION_EXAMPLES } from '@/components/molecules/BusinessFields';
import type { Channel } from '@/features/onboarding';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

let channels: Channel[];
let saved: unknown[];
const CODE = '551023';

beforeEach(() => {
  push.mockClear();
  channels = [];
  saved = [];
  server.use(
    http.put(apiUrl('/me/business_profile'), async ({ request }) => {
      const body = (await request.json()) as object;
      saved.push(body);
      return HttpResponse.json({ ...body, updated_at: '2026-12-18T06:15:00Z' });
    }),
    http.get(apiUrl('/me/channels'), () => HttpResponse.json({ items: channels })),
    http.post(apiUrl('/me/channels'), async ({ request }) => {
      const { type, address } = (await request.json()) as Pick<Channel, 'type' | 'address'>;
      if (channels.some((c) => c.address === address)) {
        return HttpResponse.json(errorBody('CHANNEL_EXISTS', 'This channel is already added.'), {
          status: 409,
        });
      }
      const channel: Channel = {
        id: 32,
        type,
        address,
        verified: false,
        enabled: false,
        timing: 'instant',
        unsubscribed_at: null,
        unsubscribed_via: null,
      };
      channels = [...channels, channel];
      return HttpResponse.json({ id: 32, type, verified: false, enabled: false }, { status: 201 });
    }),
    http.post(apiUrl('/me/channels/:id/verify'), async ({ request, params }) => {
      const { code } = (await request.json()) as { code: string };
      if (code !== CODE) {
        return HttpResponse.json(
          errorBody(
            'CHANNEL_CODE_INVALID',
            "That code didn't match. Check the latest message we sent.",
          ),
          { status: 400 },
        );
      }
      channels = channels.map((c) =>
        c.id === Number(params.id) ? { ...c, verified: true, enabled: true } : c,
      );
      return HttpResponse.json({ id: Number(params.id), verified: true, enabled: true });
    }),
  );
});

function renderPage() {
  render(
    <QueryProvider>
      <OnboardingPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}
type User = ReturnType<typeof userEvent.setup>;

async function toFilters(user: User) {
  await user.click(screen.getByRole('button', { name: 'Civil contractor' }));
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByRole('heading', { name: 'Which tenders do you want?' });
}

async function toChannels(user: User) {
  await toFilters(user);
  await user.click(screen.getByRole('checkbox', { name: 'Uttarakhand' }));
  await user.click(screen.getByRole('button', { name: 'Save and continue' }));
  await screen.findByRole('heading', { name: 'Where should alerts go?' });
}

// Whole journeys over a form with 40 checkboxes: slower than the default 5 seconds on a busy CI.
describe('Onboarding page', { timeout: 20_000 }, () => {
  it('goes through all three steps to the dashboard', async () => {
    const user = renderPage();
    await toFilters(user);
    expect(screen.getByRole('group', { name: 'Filters' })).toHaveFocus();
    await user.click(screen.getByRole('checkbox', { name: 'Uttarakhand' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Maximum tender value (Rs)' }),
      '5,00,00,000',
    );
    expect(screen.getByText('Rs 5.00 crore')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    await screen.findByRole('heading', { name: 'Where should alerts go?' });
    expect(saved).toEqual([
      {
        description: DESCRIPTION_EXAMPLES[0]!.text,
        states: ['UK'],
        types: ['tender'],
        max_value: 50_000_000,
      },
    ]);

    await user.selectOptions(screen.getByRole('combobox', { name: 'Send alerts on' }), 'whatsapp');
    await user.type(screen.getByRole('textbox', { name: 'WhatsApp number' }), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    const code = await screen.findByRole('textbox', { name: '6-digit code' });
    expect(code).toHaveAccessibleDescription('Sent to +919876543210 on WhatsApp.');
    await user.type(code, '111111');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText(/That code didn't match/)).toBeInTheDocument();
    await user.clear(code);
    await user.type(code, CODE);
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText('Verified')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to dashboard' }));
    expect(push).toHaveBeenCalledWith('/dashboard');
  });

  it('does not leave a step with mistakes in it, and keeps the text on Back', async () => {
    const user = renderPage();
    await user.type(screen.getByRole('textbox', { name: 'Your business' }), 'Roads');
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(
      await screen.findByText('Write at least 50 characters about your business.'),
    ).toBeInTheDocument();

    await toFilters(user);
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    expect(await screen.findByText('Pick at least one state.')).toBeInTheDocument();
    expect(saved).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('textbox', { name: 'Your business' })).toHaveValue(
      DESCRIPTION_EXAMPLES[0]!.text,
    );
  });

  it('goes back to the paragraph when the backend refuses it', async () => {
    server.use(
      http.put(apiUrl('/me/business_profile'), () =>
        HttpResponse.json(
          errorBody('VALIDATION_ERROR', 'Some fields are not valid.', [
            { field: 'description', message: 'Write about your own business.' },
          ]),
          { status: 422 },
        ),
      ),
    );
    const user = renderPage();
    await toFilters(user);
    await user.click(screen.getByRole('checkbox', { name: 'Uttarakhand' }));
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    expect(
      await screen.findByRole('textbox', { name: 'Your business' }),
    ).toHaveAccessibleDescription('Write about your own business.');
  });

  it('shows a server error above the filters and stays there', async () => {
    server.use(
      http.put(apiUrl('/me/business_profile'), () =>
        HttpResponse.json(errors.internal, { status: 500 }),
      ),
    );
    const user = renderPage();
    await toFilters(user);
    await user.click(screen.getByRole('checkbox', { name: 'Uttarakhand' }));
    await user.click(screen.getByRole('button', { name: 'Save and continue' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.internal.error.message);
    expect(screen.getByRole('heading', { name: 'Which tenders do you want?' })).toBeInTheDocument();
  });

  it('refuses a channel added twice, and can enter the code of the first one later', async () => {
    channels = [
      {
        id: 32,
        type: 'whatsapp',
        address: '+919876543210',
        verified: false,
        enabled: false,
        timing: 'instant',
        unsubscribed_at: null,
        unsubscribed_via: null,
      },
    ];
    const user = renderPage();
    await toChannels(user);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Send alerts on' }), 'whatsapp');
    await user.type(screen.getByRole('textbox', { name: 'WhatsApp number' }), '9876543210');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    expect(await screen.findByText('This channel is already added.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Enter code' }));
    await user.type(screen.getByRole('textbox', { name: '6-digit code' }), CODE);
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText('Verified')).toBeInTheDocument();
  });

  it('can be finished without a channel', async () => {
    const user = renderPage();
    await toChannels(user);
    await user.click(screen.getByRole('button', { name: 'Skip for now' }));
    await waitFor(() => expect(push).toHaveBeenCalledWith('/dashboard'));
  });
});
