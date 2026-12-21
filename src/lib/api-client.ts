import { currentPath, currentPathname, isBrowser, navigateTo } from './browser';

/**
 * The only file in the app that talks to the network (frontend-lld.md, section 3.1).
 * Adds the base URL and /api/v1, sends the session cookie, sets JSON headers and a
 * 15 second timeout, turns error bodies into ApiError and sends the user to /login on 401.
 */

export const API_TIMEOUT_MS = 15_000;
export const LOGIN_PATH = '/login';

/** One field error from a 422 VALIDATION_ERROR (nivida-backend/docs/api-contracts.md). */
export interface ApiErrorDetail {
  field: string;
  message: string;
}

/** Error codes the client creates itself, when there is no backend body to read. */
export const CLIENT_ERROR = {
  TIMEOUT: {
    code: 'TIMEOUT',
    message: 'The server took too long to answer. Check your connection and try again.',
  },
  NETWORK_ERROR: {
    code: 'NETWORK_ERROR',
    message: 'Could not reach Nivida. Check your connection and try again.',
  },
  INTERNAL_ERROR: {
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong on our side. Please try again in a few minutes.',
  },
} as const;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];
  readonly requestId: string | undefined;

  constructor(
    status: number,
    code: string,
    message: string,
    details: ApiErrorDetail[] = [],
    requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }

  /** Timeouts and network failures: there was no HTTP response. */
  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

function apiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_URL ?? '';
  return `${base.replace(/\/+$/, '')}/api/v1`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseDetails(value: unknown): ApiErrorDetail[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item: unknown) =>
    isRecord(item) && typeof item.field === 'string' && typeof item.message === 'string'
      ? [{ field: item.field, message: item.message }]
      : [],
  );
}

/** Reads the backend error body: { error: { code, message, details, request_id } }. */
function toApiError(status: number, body: unknown): ApiError {
  const error = isRecord(body) ? body.error : undefined;
  if (isRecord(error) && typeof error.code === 'string' && typeof error.message === 'string') {
    const requestId = typeof error.request_id === 'string' ? error.request_id : undefined;
    return new ApiError(status, error.code, error.message, parseDetails(error.details), requestId);
  }
  // Not the backend format (for example an HTML page from a proxy).
  return new ApiError(
    status,
    CLIENT_ERROR.INTERNAL_ERROR.code,
    CLIENT_ERROR.INTERNAL_ERROR.message,
  );
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** Sends the user to /login and remembers the page to return to. Not on /login itself. */
function redirectToLogin(): void {
  if (!isBrowser() || currentPathname() === LOGIN_PATH) return;
  navigateTo(`${LOGIN_PATH}?next=${encodeURIComponent(currentPath())}`);
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_TIMEOUT_MS);

  // A caller's own signal (for example TanStack Query cancelling a request) still works.
  const callerSignal = init.signal;
  const onCallerAbort = () => controller.abort(callerSignal?.reason);
  if (callerSignal?.aborted) controller.abort(callerSignal.reason);
  callerSignal?.addEventListener('abort', onCallerAbort);

  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  let body: unknown;
  try {
    res = await fetch(`${apiBaseUrl()}${path}`, {
      ...init,
      headers,
      credentials: 'include', // sends the nv_session cookie
      signal: controller.signal,
    });
    body = res.status === 204 ? undefined : await readJson(res);
  } catch (err) {
    if (timedOut) {
      throw new ApiError(0, CLIENT_ERROR.TIMEOUT.code, CLIENT_ERROR.TIMEOUT.message);
    }
    if (callerSignal?.aborted) throw err; // cancelled on purpose: pass the AbortError up
    throw new ApiError(0, CLIENT_ERROR.NETWORK_ERROR.code, CLIENT_ERROR.NETWORK_ERROR.message);
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener('abort', onCallerAbort);
  }

  if (res.status === 204) return undefined as T;

  if (!res.ok) {
    const error = toApiError(res.status, body);
    if (res.status === 401) redirectToLogin();
    throw error;
  }
  return body as T;
}
