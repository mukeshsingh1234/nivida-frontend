import { CircleAlert } from 'lucide-react';
import type { ChangeEventHandler, FocusEventHandler, FormEventHandler, Ref } from 'react';

import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';

/** What a form library such as React Hook Form's register() puts on an input. */
export interface LoginInputBindings {
  name: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  onBlur: FocusEventHandler<HTMLInputElement>;
  ref: Ref<HTMLInputElement>;
}

export interface LoginFormProps {
  /** First the email, then the 6-digit code sent to it. */
  step: 'email' | 'code';
  /** The email the code was sent to, shown on the code step. */
  email?: string;
  emailInput: LoginInputBindings;
  codeInput: LoginInputBindings;
  /** Under the field: from the Zod schema, a backend 422 or OTP_INVALID. */
  emailError?: string;
  codeError?: string;
  /** Any other backend error (rate limits, OTP_LOCKED, network), shown as it is. */
  formError?: string;
  /** The backend message after a code is sent, shown as it is. */
  notice?: string;
  submitting?: boolean;
  resending?: boolean;
  onSubmitEmail: FormEventHandler<HTMLFormElement>;
  onSubmitCode: FormEventHandler<HTMLFormElement>;
  onChangeEmail: () => void;
  onResendCode: () => void;
}

/**
 * Sign-in card of /login (frontend-lld.md, section 4): email, then the 6-digit code.
 * Props only; the page owns the forms and the requests.
 */
export function LoginForm({
  step,
  email,
  emailInput,
  codeInput,
  emailError,
  codeError,
  formError,
  notice,
  submitting = false,
  resending = false,
  onSubmitEmail,
  onSubmitCode,
  onChangeEmail,
  onResendCode,
}: LoginFormProps) {
  return (
    <section
      aria-labelledby="login-title"
      className="flex w-full max-w-sm flex-col gap-6 rounded-lg border border-border bg-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-col gap-2">
        <p className="text-wordmark text-primary-500">Nivida</p>
        <h1 id="login-title" className="text-h1 text-ink">
          Sign in
        </h1>
        <p className="text-body text-ink-muted">
          {step === 'email'
            ? 'Enter your email and you will get a 6-digit code to sign in.'
            : `Enter the 6-digit code sent to ${email ?? 'your email'}.`}
        </p>
      </div>

      {formError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-danger-bg p-3 text-body-sm text-danger"
        >
          <Icon icon={CircleAlert} />
          {formError}
        </p>
      )}

      {step === 'email' ? (
        <form noValidate onSubmit={onSubmitEmail} className="flex flex-col gap-4">
          <FormField label="Email" error={emailError}>
            {(field) => (
              <Input
                {...field}
                {...emailInput}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="owner@sharmabuilders.in"
              />
            )}
          </FormField>
          <Button type="submit" fullWidth loading={submitting} loadingLabel="Sending code…">
            Send code
          </Button>
        </form>
      ) : (
        <form noValidate onSubmit={onSubmitCode} className="flex flex-col gap-4">
          {notice && (
            <p role="status" className="text-body-sm text-ink-muted">
              {notice}
            </p>
          )}
          <FormField label="6-digit code" help="The code works for 10 minutes." error={codeError}>
            {(field) => (
              <Input
                {...field}
                {...codeInput}
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="482913"
              />
            )}
          </FormField>
          <Button type="submit" fullWidth loading={submitting} loadingLabel="Signing in…">
            Sign in
          </Button>
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={onChangeEmail}>
              Use another email
            </Button>
            <Button
              variant="ghost"
              size="sm"
              loading={resending}
              loadingLabel="Sending…"
              onClick={onResendCode}
            >
              Send a new code
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
