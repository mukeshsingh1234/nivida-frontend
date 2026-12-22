/**
 * Error bodies exactly as in nivida-backend/docs/api-contracts.md.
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
  otpInvalid: errorBody('OTP_INVALID', 'The code is wrong or has expired. Request a new one.'),
  otpLocked: errorBody('OTP_LOCKED', 'Too many wrong codes. Try again in 15 minutes.'),
  otpRateLimited: errorBody('RATE_LIMITED', 'Too many codes requested. Try again after an hour.'),
  tenderNotFound: errorBody('TENDER_NOT_FOUND', "This tender doesn't exist or was removed."),
  internal: errorBody(
    'INTERNAL_ERROR',
    'Something went wrong on our side. Please try again in a few minutes.',
  ),
} as const;

/** Accounts responses from api-contracts.md. */
export const authFixtures = {
  validCode: '482913',
  otpRequested: {
    message: 'If this email can sign in, we have sent a 6-digit code.',
    expires_in: 600,
  },
  verified: {
    user: { id: 812, email: 'owner@sharmabuilders.in', name: null, role: 'user' },
    is_new: false,
  },
  me: {
    id: 812,
    email: 'owner@sharmabuilders.in',
    name: 'Rakesh Sharma',
    phone: '+919876543210',
    role: 'user',
    created_at: '2026-12-18T06:10:00Z',
  },
} as const;
