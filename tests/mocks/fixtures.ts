import type { Tender } from '@/features/tenders';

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
  sourceNameTaken: errorBody('SOURCE_NAME_TAKEN', 'A source with this name already exists.'),
  notFound: errorBody('NOT_FOUND', "We couldn't find what you were looking for."),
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

/** Admin responses from api-contracts.md (Admin). */
export const adminFixtures = {
  uktenders: {
    id: 3,
    name: 'uktenders',
    type: 'website',
    base_url: 'https://uktenders.gov.in',
    schedule: '0 */2 * * *',
    settings: { list_selector: '#activeTenders tr', pages: 3 },
    status: 'active',
    next_run_at: '2026-12-18T08:00:00Z',
    last_success_at: '2026-12-18T06:00:04Z',
    last_run: { status: 'ok', found: 41, new: 6 },
  },
  run: {
    id: 7781,
    started_at: '2026-12-18T06:00:00Z',
    finished_at: '2026-12-18T06:00:04Z',
    status: 'ok',
    detail: 'ok',
    found: 41,
    new: 6,
    error: null,
  },
} as const;

/** The example of GET /tenders/{id} in api-contracts.md. */
export const tenderFixtures = {
  tender: {
    id: 90412,
    title: 'Construction of RCC road with side drains, Vikasnagar to Kalsi',
    nit_number: 'PWD/VKN/2026-27/114',
    department: 'PWD Uttarakhand',
    state: 'UK',
    value: 2450000,
    emd: 49000,
    published_at: '2026-12-17T05:00:00Z',
    closing_at: '2027-01-06T11:00:00Z',
    status: 'open',
    tender_fee: 1000,
    completion_period_days: 180,
    bid_opening_at: '2027-01-07T06:00:00Z',
    summary: 'RCC road with side drains on the Vikasnagar to Kalsi stretch.',
    eligibility: ['Class C or above', '3 similar works in 5 years'],
    notable_points: [
      {
        title: 'Site visit is mandatory',
        detail: 'Bids without a site visit certificate from the AE are rejected.',
        page: 4,
      },
    ],
    other_facts: [{ label: 'Defect liability period', value: '3 years', page: 9 }],
    low_confidence_fields: ['completion_period_days'],
    documents: [
      { name: 'NIT.pdf', url: 'https://uktenders.gov.in/nit.pdf', protection: 'readable' },
    ],
    sources: [{ portal: 'uktenders.gov.in', url: 'https://uktenders.gov.in/t/90412' }],
    amendments: [{ at: '2026-12-28T09:00:00Z', change: 'closing date moved to 6 Jan' }],
    saved: false,
    feedback: null,
  } satisfies Tender,
};
