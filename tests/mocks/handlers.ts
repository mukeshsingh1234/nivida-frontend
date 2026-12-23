import { http, HttpResponse, type HttpHandler } from 'msw';

import { apiUrl } from './api';
import { adminFixtures, authFixtures, errors, tenderFixtures } from './fixtures';

/**
 * Default MSW handlers shared by all unit and integration tests.
 * Feature handlers are added here as endpoints are built; tests override them with server.use().
 */
export const handlers: HttpHandler[] = [
  http.post(apiUrl('/auth/otp/request'), () =>
    HttpResponse.json(authFixtures.otpRequested, { status: 202 }),
  ),
  http.post(apiUrl('/auth/otp/verify'), async ({ request }) => {
    const body = (await request.json()) as { code?: string };
    if (body.code !== authFixtures.validCode) {
      return HttpResponse.json(errors.otpInvalid, { status: 400 });
    }
    return HttpResponse.json(authFixtures.verified);
  }),
  http.post(apiUrl('/auth/logout'), () => new HttpResponse(null, { status: 204 })),
  http.get(apiUrl('/me'), () => HttpResponse.json(authFixtures.me)),

  http.get(apiUrl('/admin/sources'), () => HttpResponse.json({ items: [adminFixtures.uktenders] })),
  http.post(apiUrl('/admin/sources'), async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        ...adminFixtures.uktenders,
        ...body,
        id: 9,
        status: 'active',
        last_run: null,
        last_success_at: null,
      },
      { status: 201 },
    );
  }),
  http.patch(apiUrl('/admin/sources/:id'), async ({ params, request }) => {
    const { status } = (await request.json()) as { status: string };
    if (Number(params.id) !== adminFixtures.uktenders.id) {
      return HttpResponse.json(errors.notFound, { status: 404 });
    }
    return HttpResponse.json({
      ...adminFixtures.uktenders,
      status,
      next_run_at: status === 'paused' ? null : adminFixtures.uktenders.next_run_at,
    });
  }),
  http.get(apiUrl('/tenders/:id'), ({ params }) =>
    Number(params.id) === tenderFixtures.tender.id
      ? HttpResponse.json(tenderFixtures.tender)
      : HttpResponse.json(errors.tenderNotFound, { status: 404 }),
  ),
  http.get(apiUrl('/admin/sources/:id/runs'), ({ params }) => {
    if (Number(params.id) !== adminFixtures.uktenders.id) {
      return HttpResponse.json(errors.notFound, { status: 404 });
    }
    return HttpResponse.json({ items: [adminFixtures.run], next_cursor: null });
  }),
];
