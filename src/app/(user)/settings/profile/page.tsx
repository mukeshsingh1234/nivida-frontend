'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { TriangleAlert } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { AccountForm } from '@/components/molecules/AccountForm';
import { BusinessProfileForm } from '@/components/molecules/BusinessProfileForm';
import { EmptyState } from '@/components/molecules/EmptyState';
import { Toast } from '@/components/molecules/Toast';
import {
  accountSchema,
  useSession,
  useUpdateMe,
  type AccountOutput,
  type AccountValues,
  type Me,
} from '@/features/auth';
import {
  BUSINESS_PROFILE_DEFAULTS,
  businessProfileSchema,
  parseAmount,
  toProfileValues,
  useBusinessProfile,
  useSaveBusinessProfile,
  type BusinessProfile,
  type BusinessProfileOutput,
  type BusinessProfileValues,
} from '@/features/onboarding';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';
import { splitApiError } from '@/lib/form-errors';

const PROFILE_FIELDS = ['description', 'states', 'types', 'min_value', 'max_value'] as const;
const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

// Each form is mounted once its data is there, so a later refetch never overwrites what is typed.

function BusinessSection({
  profile,
  onSaved,
}: {
  profile: BusinessProfile | null;
  onSaved: (message: string) => void;
}) {
  const save = useSaveBusinessProfile();
  const { register, handleSubmit, control, setValue, formState } = useForm<
    BusinessProfileValues,
    unknown,
    BusinessProfileOutput
  >({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: profile ? toProfileValues(profile) : BUSINESS_PROFILE_DEFAULTS,
  });
  const [description, minValue, maxValue] = useWatch({
    control,
    name: ['description', 'min_value', 'max_value'],
  });
  const backend = splitApiError(save.error, PROFILE_FIELDS);
  const errorOf = (field: (typeof PROFILE_FIELDS)[number]) =>
    formState.errors[field]?.message ?? backend.fieldErrors[field];

  return (
    <BusinessProfileForm
      description={{
        field: register('description'),
        length: description.trim().length,
        error: errorOf('description'),
        // Examples only help with an empty box: they would replace a saved paragraph.
        onUseExample: profile
          ? undefined
          : (text) => setValue('description', text, { shouldValidate: true }),
      }}
      filters={{
        fields: {
          states: register('states'),
          types: register('types'),
          min_value: register('min_value'),
          max_value: register('max_value'),
        },
        errors: {
          states: errorOf('states'),
          types: errorOf('types'),
          min_value: errorOf('min_value'),
          max_value: errorOf('max_value'),
        },
        minValue: parseAmount(minValue),
        maxValue: parseAmount(maxValue),
      }}
      formError={backend.formError}
      submitting={save.isPending}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, {
          onSuccess: () => onSaved('Business saved. New matches start in about a minute.'),
        }),
      )}
    />
  );
}

function AccountSection({ me, onSaved }: { me: Me; onSaved: (message: string) => void }) {
  const update = useUpdateMe();
  const { register, handleSubmit, formState } = useForm<AccountValues, unknown, AccountOutput>({
    resolver: zodResolver(accountSchema),
    defaultValues: { name: me.name ?? '', phone: me.phone ?? '' },
  });
  const backend = splitApiError(update.error, ['name', 'phone'] as const, { PHONE_TAKEN: 'phone' });
  return (
    <AccountForm
      email={me.email}
      nameField={register('name')}
      phoneField={register('phone')}
      errors={{
        name: formState.errors.name?.message ?? backend.fieldErrors.name,
        phone: formState.errors.phone?.message ?? backend.fieldErrors.phone,
      }}
      formError={backend.formError}
      submitting={update.isPending}
      onSubmit={handleSubmit((input) =>
        update.mutate(input, { onSuccess: () => onSaved('Account saved.') }),
      )}
    />
  );
}

/** Business paragraph, filters, name and mobile number (frontend-lld.md, section 4). */
export default function ProfilePage() {
  const profile = useBusinessProfile();
  const session = useSession();
  const [saved, setSaved] = useState<string>();
  const closeSaved = useCallback(() => setSaved(undefined), []);
  const failed = [profile, session].find((query) => query.data === undefined && query.isError);

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-ink">Your business and account</h1>
        <p className="text-body">
          <Link href="/settings">Back to settings</Link>
        </p>
      </div>
      {failed ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load your details"
          error
          action={
            <Button variant="secondary" onClick={() => void failed.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(failed.error)}
        </EmptyState>
      ) : profile.data === undefined || !session.data ? (
        <div role="status" aria-busy="true" aria-label="Loading your details" className="h-40">
          <Skeleton shape="block" />
        </div>
      ) : (
        <>
          <BusinessSection profile={profile.data} onSaved={setSaved} />
          <AccountSection me={session.data} onSaved={setSaved} />
        </>
      )}
      {saved ? <Toast tone="success" message={saved} onDismiss={closeSaved} /> : null}
    </div>
  );
}
