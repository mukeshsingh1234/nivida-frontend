import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { apiUrl } from '../../../../tests/mocks/api';
import { adminFixtures } from '../../../../tests/mocks/fixtures';
import { server } from '../../../../tests/mocks/server';
import { adminService } from '../services/admin.service';

describe('adminService', () => {
  it('listSources reads GET /admin/sources', async () => {
    await expect(adminService.listSources()).resolves.toEqual({ items: [adminFixtures.uktenders] });
  });

  it('createSource posts the source', async () => {
    let body: unknown;
    server.use(
      http.post(apiUrl('/admin/sources'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(adminFixtures.uktenders, { status: 201 });
      }),
    );
    const input = {
      name: 'cppp',
      type: 'website' as const,
      base_url: 'https://eprocure.gov.in',
      schedule: '30 */3 * * *',
      settings: { list_selector: 'table.list tr' },
    };
    await adminService.createSource(input);
    expect(body).toEqual(input);
  });

  it('setSourceStatus patches only the status', async () => {
    let body: unknown;
    let id: unknown;
    server.use(
      http.patch(apiUrl('/admin/sources/:id'), async ({ params, request }) => {
        id = params.id;
        body = await request.json();
        return HttpResponse.json({ ...adminFixtures.uktenders, status: 'paused' });
      }),
    );
    await expect(adminService.setSourceStatus({ id: 3, status: 'paused' })).resolves.toMatchObject({
      status: 'paused',
    });
    expect(id).toBe('3');
    expect(body).toEqual({ status: 'paused' });
  });

  it('listRuns asks for 20 runs, with the cursor when there is one', async () => {
    const urls: string[] = [];
    server.use(
      http.get(apiUrl('/admin/sources/:id/runs'), ({ request }) => {
        urls.push(new URL(request.url).search);
        return HttpResponse.json({ items: [], next_cursor: null });
      }),
    );
    await adminService.listRuns(3);
    await adminService.listRuns(3, 'abc');
    expect(urls).toEqual(['?limit=20', '?limit=20&cursor=abc']);
  });
});
