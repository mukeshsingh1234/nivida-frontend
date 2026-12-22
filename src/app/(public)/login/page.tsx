'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useForm } from 'react-hook-form';

import { LoginForm } from '@/components/molecules/LoginForm';
import {
  codeStepSchema,
  emailStepSchema,
  pathAfterSignIn,
  useRequestOtp,
  useVerifyOtp,
  type CodeStepValues,
  type EmailStepValues,
} from '@/features/auth';
import { splitApiError } from '@/lib/form-errors';

/** Email -> 6-digit code (frontend-lld.md, section 4). The page is the organism. */
function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The email a code was sent to; null on the email step. UI state, not server data.
  const [sentTo, setSentTo] = useState<string | null>(null);

  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp();
  const emailForm = useForm<EmailStepValues>({
    resolver: zodResolver(emailStepSchema),
    defaultValues: { email: '' },
  });
  const codeForm = useForm<CodeStepValues>({
    resolver: zodResolver(codeStepSchema),
    defaultValues: { code: '' },
  });

  const requestError = splitApiError(requestOtp.error, ['email'] as const);
  const verifyError = splitApiError(verifyOtp.error, ['code'] as const, { OTP_INVALID: 'code' });

  const onSubmitEmail = emailForm.handleSubmit(({ email }) => {
    requestOtp.mutate({ email }, { onSuccess: () => setSentTo(email) });
  });

  const onSubmitCode = codeForm.handleSubmit(({ code }) => {
    if (!sentTo) return;
    verifyOtp.mutate(
      { email: sentTo, code },
      {
        onSuccess: ({ is_new }) =>
          router.replace(pathAfterSignIn(is_new, searchParams.get('next'))),
      },
    );
  });

  const onChangeEmail = () => {
    setSentTo(null);
    codeForm.reset();
    requestOtp.reset();
    verifyOtp.reset();
  };

  const onResendCode = () => {
    if (!sentTo) return;
    codeForm.reset();
    verifyOtp.reset();
    requestOtp.mutate({ email: sentTo });
  };

  const onCodeStep = sentTo !== null;

  return (
    <LoginForm
      step={onCodeStep ? 'code' : 'email'}
      email={sentTo ?? undefined}
      emailInput={emailForm.register('email')}
      codeInput={codeForm.register('code')}
      emailError={emailForm.formState.errors.email?.message ?? requestError.fieldErrors.email}
      codeError={codeForm.formState.errors.code?.message ?? verifyError.fieldErrors.code}
      formError={
        onCodeStep ? (verifyError.formError ?? requestError.formError) : requestError.formError
      }
      notice={onCodeStep ? requestOtp.data?.message : undefined}
      submitting={onCodeStep ? verifyOtp.isPending || verifyOtp.isSuccess : requestOtp.isPending}
      resending={onCodeStep && requestOtp.isPending}
      onSubmitEmail={onSubmitEmail}
      onSubmitCode={onSubmitCode}
      onChangeEmail={onChangeEmail}
      onResendCode={onResendCode}
    />
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6 md:p-8">
      {/* useSearchParams needs a Suspense boundary in a statically built page. */}
      <Suspense>
        <LoginScreen />
      </Suspense>
    </main>
  );
}
