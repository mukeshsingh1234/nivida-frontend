/**
 * Error bodies exactly as in nivida-backend/docs/backend-lld.md, Appendix A.1 and A.2.
 */

export interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
    request_id: string;
  };
}

export function errorBody(
  code: string,
  message: string,
  details?: { field: string; message: string }[],
): ErrorBody {
  return { error: { code, message, ...(details ? { details } : {}), request_id: 'req_8f2c1a7d' } };
}

export const errors = {
  validation: errorBody('VALIDATION_ERROR', 'Some fields are not valid.', [
    { field: 'email', message: 'Enter a valid email address.' },
  ]),
  unauthenticated: errorBody('UNAUTHENTICATED', 'Please sign in to continue.'),
  forbidden: errorBody('FORBIDDEN', "You don't have access to this page."),
  tenderNotFound: errorBody('TENDER_NOT_FOUND', "This tender doesn't exist or was removed."),
  internal: errorBody(
    'INTERNAL_ERROR',
    'Something went wrong on our side. Please try again in a few minutes.',
  ),
} as const;
