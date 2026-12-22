import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import UserLayout from '@/app/(user)/layout';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { authFixtures } from '../mocks/fixtures';
import { server } from '../mocks/server';

vi.mock('next/navigation', () => ({ usePathname: () => '/saved' }));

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
    expect(screen.getAllByRole('link', { name: 'Saved' })[0]).toHaveAttribute(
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
});
