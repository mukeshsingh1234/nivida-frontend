import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import SettingsPage from '@/app/(user)/settings/page';
import type { Channel } from '@/features/onboarding';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

const EMAIL = 'owner@sharmabuilders.in';
const PHONE = '+919876543210';
let channels: Channel[];
let sent: string[];

beforeEach(() => {
  sent = [];
  channels = [
    {
      id: 31,
      type: 'email',
      address: EMAIL,
      verified: true,
      enabled: true,
      timing: 'instant',
      unsubscribed_at: null,
      unsubscribed_via: null,
    },
    {
      id: 32,
      type: 'whatsapp',
      address: PHONE,
      verified: true,
      enabled: true,
      timing: 'instant',
      unsubscribed_at: null,
      unsubscribed_via: null,
    },
  ];
  server.use(
    http.get(apiUrl('/me/channels'), () => HttpResponse.json({ items: channels })),
    http.patch(apiUrl('/me/channels/:id'), async ({ request, params }) => {
      const change = (await request.json()) as Partial<Pick<Channel, 'enabled' | 'timing'>>;
      const what = change.timing ?? (change.enabled ? 'on' : 'off');
      sent.push(`${String(params.id)} ${what}`);
      channels = channels.map((c) => (c.id === Number(params.id) ? { ...c, ...change } : c));
      return HttpResponse.json(channels.find((c) => c.id === Number(params.id)));
    }),
    http.delete(apiUrl('/me/channels/:id'), ({ params }) => {
      sent.push(`${String(params.id)} removed`);
      channels = channels.filter((c) => c.id !== Number(params.id));
      return new HttpResponse(null, { status: 204 });
    }),
    http.post(apiUrl('/me/channels'), async ({ request }) => {
      const { type, address } = (await request.json()) as Pick<Channel, 'type' | 'address'>;
      if (channels.some((c) => c.address === address)) {
        return HttpResponse.json(errorBody('CHANNEL_EXISTS', 'This channel is already added.'), {
          status: 409,
        });
      }
      channels = [
        ...channels,
        {
          id: 33,
          type,
          address,
          verified: false,
          enabled: false,
          timing: 'instant',
          unsubscribed_at: null,
          unsubscribed_via: null,
        },
      ];
      return HttpResponse.json({ id: 33, type, verified: false, enabled: false }, { status: 201 });
    }),
    http.post(apiUrl('/me/channels/:id/verify'), ({ params }) => {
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
      <SettingsPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}
const emailSwitch = () => screen.findByRole('switch', { name: `Alerts on Email, ${EMAIL}` });

describe('Settings page', () => {
  it('turns one channel off and on again', async () => {
    const user = renderPage();
    await user.click(await emailSwitch());
    expect(await emailSwitch()).not.toBeChecked();
    await user.click(await emailSwitch());
    expect(await emailSwitch()).toBeChecked();
    await waitFor(() => expect(sent).toEqual(['31 off', '31 on']));
  });

  it('puts the switch back and shows the backend message when it fails', async () => {
    server.use(
      http.patch(apiUrl('/me/channels/:id'), () =>
        HttpResponse.json(errors.notFound, { status: 404 }),
      ),
    );
    const user = renderPage();
    await user.click(await emailSwitch());
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.notFound.error.message);
    await waitFor(async () => expect(await emailSwitch()).toBeChecked());
  });

  it('changes when alerts come, only on a channel that is on', async () => {
    const user = renderPage();
    const timing = await screen.findByRole('combobox', { name: 'When to send on Email' });
    expect(timing).toHaveValue('instant');
    await user.selectOptions(timing, 'Once a day, at 8:00 am');
    expect(timing).toHaveValue('daily');
    expect(timing).toHaveAccessibleDescription(/closes before the next email/);
    await waitFor(() => expect(sent).toEqual(['31 daily']));
    await user.click(await emailSwitch());
    expect(timing).not.toBeInTheDocument();
    await user.click(await emailSwitch());
    expect(await screen.findByRole('combobox', { name: 'When to send on Email' })).toHaveValue(
      'daily',
    );
  });

  it('puts the time back and shows the backend message when it fails', async () => {
    server.use(
      http.patch(apiUrl('/me/channels/:id'), () =>
        HttpResponse.json(errors.notFound, { status: 404 }),
      ),
    );
    const user = renderPage();
    const timing = await screen.findByRole('combobox', { name: 'When to send on Email' });
    await user.selectOptions(timing, 'daily');
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.notFound.error.message);
    await waitFor(() => expect(timing).toHaveValue('instant'));
  });

  it('stops all alerts', async () => {
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Stop all alerts' }));
    expect(await screen.findByText('All alerts are off.')).toBeInTheDocument();
    expect(sent.sort()).toEqual(['31 off', '32 off']);
    for (const item of screen.getAllByRole('switch')) expect(item).not.toBeChecked();
    expect(screen.queryByRole('button', { name: 'Stop all alerts' })).not.toBeInTheDocument();
  });

  it('shows the real state when only some channels could be stopped', async () => {
    server.use(
      http.patch(apiUrl('/me/channels/32'), () =>
        HttpResponse.json(errors.notFound, { status: 404 }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Stop all alerts' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.notFound.error.message);
    await waitFor(async () => expect(await emailSwitch()).not.toBeChecked());
    expect(screen.getByRole('switch', { name: `Alerts on WhatsApp, ${PHONE}` })).toBeChecked();
  });

  it('removes a channel only after a second tap', async () => {
    const user = renderPage();
    const remove = await screen.findByRole('button', { name: `Remove: Email, ${EMAIL}` });
    await user.click(remove);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(remove).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Remove channel' })).not.toBeInTheDocument();
    await user.click(remove);
    expect(sent).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Remove channel' }));
    expect(await screen.findByText('Channel removed.')).toBeInTheDocument();
    expect(sent).toEqual(['31 removed']);
    await waitFor(() => expect(screen.queryByText(EMAIL)).not.toBeInTheDocument());
  });

  it('adds a channel with a code, and refuses one that is there already', async () => {
    channels = [];
    const user = renderPage();
    expect(await screen.findByText(/You have no channels yet/)).toBeInTheDocument();
    const add = async () => {
      await user.selectOptions(
        screen.getByRole('combobox', { name: 'Send alerts on' }),
        'whatsapp',
      );
      await user.type(screen.getByRole('textbox', { name: 'WhatsApp number' }), '9876543210');
      await user.click(screen.getByRole('button', { name: 'Send code' }));
    };
    await add();
    const code = await screen.findByRole('textbox', { name: '6-digit code' });
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(code).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Enter code' }));
    await user.type(screen.getByRole('textbox', { name: '6-digit code' }), '551023');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText('Channel verified. Alerts are on.')).toBeInTheDocument();
    expect(
      await screen.findByRole('switch', { name: `Alerts on WhatsApp, ${PHONE}` }),
    ).toBeChecked();
    await add();
    expect(await screen.findByText('This channel is already added.')).toBeInTheDocument();
  });

  it('shows why the channels did not load, and tries again', async () => {
    server.use(
      http.get(apiUrl('/me/channels'), () => HttpResponse.json(errors.forbidden, { status: 403 }), {
        once: true,
      }),
    );
    const user = renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.forbidden.error.message);
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await emailSwitch()).toBeChecked();
  });

  it('clears the answers after a second tap, and says when it fails', async () => {
    let fail = true;
    let calls = 0;
    server.use(
      http.post(apiUrl('/me/feedback/reset'), () => {
        calls += 1;
        return fail
          ? HttpResponse.json(errors.forbidden, { status: 403 })
          : new HttpResponse(null, { status: 204 });
      }),
    );
    const user = renderPage();
    await user.click(screen.getByRole('button', { name: 'Reset learned preferences' }));
    expect(calls).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Clear my answers' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.forbidden.error.message);
    fail = false;
    await user.click(screen.getByRole('button', { name: 'Clear my answers' }));
    expect(
      await screen.findByText('Done. Matching now uses only your business profile.'),
    ).toBeInTheDocument();
    expect(calls).toBe(2);
    expect(screen.queryByRole('button', { name: 'Clear my answers' })).not.toBeInTheDocument();
  });
});
