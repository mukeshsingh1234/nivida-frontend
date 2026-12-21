import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api, API_TIMEOUT_MS, ApiError, CLIENT_ERROR } from './api-client';
import * as browser from './browser';
import { apiUrl } from '../../tests/mocks/api';
import { errors } from '../../tests/mocks/fixtures';
import { server } from '../../tests/mocks/server';

vi.mock('./browser', () => ({
  isBrowser: vi.fn(() => true),
  currentPath: vi.fn(() => '/tenders/42?tab=documents'),
  currentPathname: vi.fn(() => '/tenders/42'),
  navigateTo: vi.fn(),
}));

async function catchApiError(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (err) {
    if (err instanceof ApiError) return err;
    throw err;
  }
  throw new Error('Expected an ApiError, but the request succeeded');
}

beforeEach(() => {
  vi.mocked(browser.isBrowser).mockReturnValue(true);
  vi.mocked(browser.currentPathname).mockReturnValue('/tenders/42');
  vi.mocked(browser.currentPath).mockReturnValue('/tenders/42?tab=documents');
  vi.mocked(browser.navigateTo).mockClear();
});

describe('api: success', () => {
  it('calls NEXT_PUBLIC_API_URL + /api/v1 + path and returns the JSON body', async () => {
    server.use(http.get(apiUrl('/me'), () => HttpResponse.json({ id: 1, name: 'Asha' })));

    await expect(api<{ id: number; name: string }>('/me')).resolves.toEqual({
      id: 1,
      name: 'Asha',
    });
  });

  it('sends the cookie, JSON headers and the body', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    let received: unknown;
    let contentType: string | null = null;
    server.use(
      http.post(apiUrl('/feedback'), async ({ request }) => {
        received = await request.json();
        contentType = request.headers.get('content-type');
        return HttpResponse.json({ id: 7 }, { status: 201 });
      }),
    );

    const input = { tender_id: 42, signal: 'relevant' };
    await api('/feedback', { method: 'POST', body: JSON.stringify(input) });

    expect(received).toEqual(input);
    expect(contentType).toBe('application/json');
    const init = fetchSpy.mock.calls[0]?.[1];
    expect(init?.credentials).toBe('include');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('keeps headers given by the caller', async () => {
    let custom: string | null = null;
    server.use(
      http.get(apiUrl('/me'), ({ request }) => {
        custom = request.headers.get('x-test');
        return HttpResponse.json({});
      }),
    );

    await api('/me', { headers: { 'X-Test': 'yes' } });

    expect(custom).toBe('yes');
  });

  it('returns undefined for 204 No Content', async () => {
    server.use(http.delete(apiUrl('/me'), () => new HttpResponse(null, { status: 204 })));

    await expect(api('/me', { method: 'DELETE' })).resolves.toBeUndefined();
  });
});

describe('api: ApiError mapping', () => {
  it('maps a 422 body to status, code, message and field details', async () => {
    server.use(
      http.post(apiUrl('/auth/otp/request'), () =>
        HttpResponse.json(errors.validation, { status: 422 }),
      ),
    );

    const error = await catchApiError(
      api('/auth/otp/request', { method: 'POST', body: JSON.stringify({ email: 'x' }) }),
    );

    expect(error.status).toBe(422);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.message).toBe('Some fields are not valid.');
    expect(error.details).toEqual([{ field: 'email', message: 'Enter a valid email address.' }]);
    expect(error.requestId).toBe('req_8f2c1a7d');
    expect(error.isNetworkError).toBe(false);
  });

  it('keeps the backend message as it is and has empty details when none are sent', async () => {
    server.use(
      http.get(apiUrl('/tenders/999'), () =>
        HttpResponse.json(errors.tenderNotFound, { status: 404 }),
      ),
    );

    const error = await catchApiError(api('/tenders/999'));

    expect(error).toMatchObject({
      status: 404,
      code: 'TENDER_NOT_FOUND',
      message: "This tender doesn't exist or was removed.",
      details: [],
    });
  });

  it('ignores malformed detail entries', async () => {
    server.use(
      http.post(apiUrl('/me/business_profile'), () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Some fields are not valid.',
              details: [{ field: 'description' }, 'bad', { field: 'states', message: 'Pick one.' }],
            },
          },
          { status: 422 },
        ),
      ),
    );

    const error = await catchApiError(api('/me/business_profile', { method: 'POST', body: '{}' }));

    expect(error.details).toEqual([{ field: 'states', message: 'Pick one.' }]);
    expect(error.requestId).toBeUndefined();
  });

  it('falls back to INTERNAL_ERROR when the error body is not JSON', async () => {
    server.use(
      http.get(apiUrl('/me'), () => HttpResponse.text('<html>Bad gateway</html>', { status: 502 })),
    );

    const error = await catchApiError(api('/me'));

    expect(error.status).toBe(502);
    expect(error.code).toBe(CLIENT_ERROR.INTERNAL_ERROR.code);
    expect(error.message).toBe(CLIENT_ERROR.INTERNAL_ERROR.message);
  });

  it('falls back to INTERNAL_ERROR when the JSON is not in the backend format', async () => {
    server.use(http.get(apiUrl('/me'), () => HttpResponse.json({ oops: true }, { status: 500 })));

    const error = await catchApiError(api('/me'));

    expect(error).toMatchObject({ status: 500, code: 'INTERNAL_ERROR' });
  });

  it('does not redirect on errors other than 401', async () => {
    server.use(
      http.get(apiUrl('/admin/sources'), () =>
        HttpResponse.json(errors.forbidden, { status: 403 }),
      ),
    );

    await catchApiError(api('/admin/sources'));

    expect(browser.navigateTo).not.toHaveBeenCalled();
  });
});

describe('api: 401', () => {
  beforeEach(() => {
    server.use(
      http.get(apiUrl('/me'), () => HttpResponse.json(errors.unauthenticated, { status: 401 })),
    );
  });

  it('redirects to /login with the current page in ?next= and still throws', async () => {
    const error = await catchApiError(api('/me'));

    expect(error).toMatchObject({ status: 401, code: 'UNAUTHENTICATED' });
    expect(browser.navigateTo).toHaveBeenCalledWith(
      '/login?next=%2Ftenders%2F42%3Ftab%3Ddocuments',
    );
  });

  it('does not redirect when the user is already on /login', async () => {
    vi.mocked(browser.currentPathname).mockReturnValue('/login');

    await catchApiError(api('/me'));

    expect(browser.navigateTo).not.toHaveBeenCalled();
  });

  it('does not redirect outside the browser', async () => {
    vi.mocked(browser.isBrowser).mockReturnValue(false);

    await catchApiError(api('/me'));

    expect(browser.navigateTo).not.toHaveBeenCalled();
  });
});

describe('api: timeout and network errors', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it(`throws TIMEOUT after ${API_TIMEOUT_MS / 1000} seconds`, async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    server.use(
      http.get(apiUrl('/recommendations'), async () => {
        await delay('infinite');
        return HttpResponse.json({});
      }),
    );

    const result = catchApiError(api('/recommendations'));
    await vi.advanceTimersByTimeAsync(API_TIMEOUT_MS);
    const error = await result;

    expect(error).toMatchObject({
      status: 0,
      code: CLIENT_ERROR.TIMEOUT.code,
      message: CLIENT_ERROR.TIMEOUT.message,
    });
    expect(error.isNetworkError).toBe(true);
  });

  it('does not time out before the limit', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    let release: () => void = () => {};
    server.use(
      http.get(apiUrl('/recommendations'), async () => {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
        return HttpResponse.json({ items: [], next_cursor: null });
      }),
    );

    const result = api('/recommendations');
    await vi.advanceTimersByTimeAsync(API_TIMEOUT_MS - 1);
    release();

    await expect(result).resolves.toEqual({ items: [], next_cursor: null });
  });

  it('throws NETWORK_ERROR when the server cannot be reached', async () => {
    server.use(http.get(apiUrl('/me'), () => HttpResponse.error()));

    const error = await catchApiError(api('/me'));

    expect(error).toMatchObject({ status: 0, code: CLIENT_ERROR.NETWORK_ERROR.code });
    expect(error.isNetworkError).toBe(true);
  });

  it('passes a cancellation by the caller up as an AbortError, not an ApiError', async () => {
    server.use(
      http.get(apiUrl('/me'), async () => {
        await delay('infinite');
        return HttpResponse.json({});
      }),
    );
    const controller = new AbortController();

    const result = api('/me', { signal: controller.signal });
    controller.abort();

    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('does not send the request when the caller signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(api('/me', { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
