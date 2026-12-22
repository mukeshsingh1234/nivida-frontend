import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import AdminLayout from '@/app/(admin)/layout';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { authFixtures } from '../mocks/fixtures';
import { server } from '../mocks/server';

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/sources/3/runs' }));

describe('Admin layout', () => {
  it('shows the Header with Admin current and a wide content column', async () => {
    server.use(
      http.get(apiUrl('/me'), () => HttpResponse.json({ ...authFixtures.me, role: 'admin' })),
    );
    render(
      <QueryProvider>
        <AdminLayout>
          <p>Admin content</p>
        </AdminLayout>
      </QueryProvider>,
    );
    expect(screen.getByRole('main')).toHaveClass('max-w-content-wide');
    expect(screen.getByRole('main')).toHaveTextContent('Admin content');
    const admin = await screen.findAllByRole('link', { name: 'Admin' });
    expect(admin[0]).toHaveAttribute('aria-current', 'page');
  });
});
