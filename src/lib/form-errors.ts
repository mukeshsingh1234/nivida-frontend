import { ApiError, CLIENT_ERROR } from './api-client';

export interface SplitApiError<F extends string> {
  /** Messages to show under the matching form fields. */
  fieldErrors: Partial<Record<F, string>>;
  /** The message to show above the form, when no field matched. */
  formError: string | undefined;
}

/**
 * Splits an error from a mutation for a form (CLAUDE.md, rule 9): 422 details[] go under the
 * matching field, the codes in `codeToField` (for example OTP_INVALID -> code) under that field,
 * and everything else is shown as it is above the form.
 */
export function splitApiError<F extends string>(
  error: unknown,
  fields: readonly F[],
  codeToField: Partial<Record<string, F>> = {},
): SplitApiError<F> {
  if (!error) return { fieldErrors: {}, formError: undefined };
  if (!(error instanceof ApiError)) {
    return { fieldErrors: {}, formError: CLIENT_ERROR.INTERNAL_ERROR.message };
  }

  const field = codeToField[error.code];
  if (field)
    return {
      fieldErrors: { [field]: error.message } as Partial<Record<F, string>>,
      formError: undefined,
    };

  const fieldErrors: Partial<Record<F, string>> = {};
  const unmatched: string[] = [];
  for (const detail of error.details) {
    const name = fields.find((f) => f === detail.field);
    if (name && !fieldErrors[name]) fieldErrors[name] = detail.message;
    else if (!name) unmatched.push(detail.message);
  }
  const anyField = Object.keys(fieldErrors).length > 0;
  const formError =
    anyField && unmatched.length === 0 ? undefined : (unmatched[0] ?? error.message);
  return { fieldErrors, formError };
}
