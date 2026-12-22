import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import type { ApiError } from '@/lib/api-client';

import { apiUrl } from '../../../../tests/mocks/api';
import { authFixtures } from '../../../../tests/mocks/fixtures';
import { server } from '../../../../tests/mocks/server';
import { authService } from '../services/auth.service';

describe('authService', () => {
  it('requestOtp posts the email to /auth/otp/request', async () => {
    let body: unknown;
    server.use(
      http.post(apiUrl('/auth/otp/request'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(authFixtures.otpRequested, { status: 202 });
      }),
    );
    await expect(authService.requestOtp({ email: 'owner@sharmabuilders.in' })).resolves.toEqual(
      authFixtures.otpRequested,
    );
    expect(body).toEqual({ email: 'owner@sharmabuilders.in' });
  });

  it('verifyOtp posts the email and code to /auth/otp/verify', async () => {
    await expect(
      authService.verifyOtp({ email: 'owner@sharmabuilders.in', code: authFixtures.validCode }),
    ).resolves.toEqual(authFixtures.verified);
  });

  it('verifyOtp passes OTP_INVALID up as an ApiError', async () => {
    await expect(
      authService.verifyOtp({ email: 'owner@sharmabuilders.in', code: '000000' }),
    ).rejects.toMatchObject({ code: 'OTP_INVALID', status: 400 } satisfies Partial<ApiError>);
  });

  it('me reads GET /me', async () => {
    await expect(authService.me()).resolves.toEqual(authFixtures.me);
  });

  it('logout posts to /auth/logout and resolves on 204', async () => {
    let called = false;
    server.use(
      http.post(apiUrl('/auth/logout'), () => {
        called = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await expect(authService.logout()).resolves.toBeUndefined();
    expect(called).toBe(true);
  });
});
