import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import UserLayout from '@/app/(user)/layout';
import { navigateTo } from '@/lib/browser';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { authFixtures, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

vi.mock('next/navigation', () => ({ usePathname: () => '/settings' }));
vi.mock('@/lib/browser', async (original) => ({
  ...(await original<object>()),
  navigateTo: vi.fn(),
}));
beforeEach(() => vi.mocked(navigateTo).mockClear());

function renderLayout() {
  render(
    <QueryProvider>
      <UserLayout>
        <p>Page content</p>
      </UserLayout>
    </QueryProvider>,
  );
}

describe('Signed-in layout', () => {
  it('shows the Header for the current page with the user from /me', async () => {
    renderLayout();
    expect(screen.getByRole('main')).toHaveTextContent('Page content');
    expect(await screen.findByText('Signed in as Rakesh Sharma')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Settings' })[0]).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.queryByRole('link', { name: 'Admin' })).toBeNull();
  });

  it('uses the email for a user without a name and shows Admin to admins', async () => {
    server.use(
      http.get(apiUrl('/me'), () =>
        HttpResponse.json({ ...authFixtures.me, name: null, role: 'admin' }),
      ),
    );
    renderLayout();
    expect(await screen.findByText('Signed in as owner@sharmabuilders.in')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Admin' })[0]).toBeInTheDocument();
  });

  it('signs out and loads /login', async () => {
    let calls = 0;
    server.use(
      http.post(apiUrl('/auth/logout'), () => {
        calls += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderLayout();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    await vi.waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/login'));
    expect(calls).toBe(1);
    expect(screen.getByRole('button', { name: /Signing out…/ })).toBeDisabled();
  });

  it('stays signed in and says why when signing out fails', async () => {
    server.use(
      http.post(apiUrl('/auth/logout'), () => HttpResponse.json(errors.forbidden, { status: 403 })),
    );
    renderLayout();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(errors.forbidden.error.message);
    expect(navigateTo).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled();
  });
});
