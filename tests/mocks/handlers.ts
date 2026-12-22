import { http, HttpResponse, type HttpHandler } from 'msw';

import { apiUrl } from './api';
import { authFixtures, errors } from './fixtures';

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
];
