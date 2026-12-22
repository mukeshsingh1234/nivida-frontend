import { describe, expect, it } from 'vitest';

import { ApiError, CLIENT_ERROR } from './api-client';
import { splitApiError } from './form-errors';

const fields = ['email', 'code'] as const;

describe('splitApiError', () => {
  it('returns nothing when there is no error', () => {
    expect(splitApiError(null, fields)).toEqual({ fieldErrors: {}, formError: undefined });
  });

  it('puts 422 details under the matching fields', () => {
    const error = new ApiError(422, 'VALIDATION_ERROR', 'Some fields are not valid.', [
      { field: 'email', message: 'Enter a valid email address.' },
      { field: 'email', message: 'A second message' },
    ]);
    expect(splitApiError(error, fields)).toEqual({
      fieldErrors: { email: 'Enter a valid email address.' },
      formError: undefined,
    });
  });

  it('shows a detail for a field the form does not have above the form', () => {
    const error = new ApiError(422, 'VALIDATION_ERROR', 'Some fields are not valid.', [
      { field: 'email', message: 'Enter a valid email address.' },
    ]);
    expect(splitApiError(error, ['code'] as const)).toEqual({
      fieldErrors: {},
      formError: 'Enter a valid email address.',
    });
  });

  it('puts a mapped error code under its field', () => {
    const error = new ApiError(400, 'OTP_INVALID', 'The code is wrong or has expired.');
    expect(splitApiError(error, fields, { OTP_INVALID: 'code' })).toEqual({
      fieldErrors: { code: 'The code is wrong or has expired.' },
      formError: undefined,
    });
  });

  it('shows any other backend message as it is', () => {
    const error = new ApiError(429, 'OTP_LOCKED', 'Too many wrong codes. Try again in 15 minutes.');
    expect(splitApiError(error, fields).formError).toBe(
      'Too many wrong codes. Try again in 15 minutes.',
    );
  });

  it('uses the generic message for an error that is not an ApiError', () => {
    expect(splitApiError(new Error('boom'), fields).formError).toBe(
      CLIENT_ERROR.INTERNAL_ERROR.message,
    );
  });
});
