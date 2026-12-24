'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { BusinessDescriptionStep } from '@/components/molecules/BusinessDescriptionStep';
import { BusinessFiltersStep } from '@/components/molecules/BusinessFiltersStep';
import { ChannelsStep, type OnboardingChannel } from '@/components/molecules/ChannelsStep';
import { StepProgress } from '@/components/molecules/StepProgress';
import { codeStepSchema, type CodeStepValues } from '@/features/auth';
import {
  BUSINESS_PROFILE_DEFAULTS,
  businessProfileSchema,
  channelSchema,
  parseAmount,
  useAddChannel,
  useChannels,
  useSaveBusinessProfile,
  useVerifyChannel,
  type BusinessProfileOutput,
  type BusinessProfileValues,
  type ChannelOutput,
  type ChannelValues,
} from '@/features/onboarding';
import { splitApiError } from '@/lib/form-errors';

const STEPS = ['Business', 'Filters', 'Alerts'];
const PROFILE_FIELDS = ['description', 'states', 'types', 'min_value', 'max_value'] as const;

/** Business paragraph -> filters -> alert channels (frontend-lld.md, section 4). */
export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  // The channel waiting for its code. UI state: which form is open.
  const [verifying, setVerifying] = useState<OnboardingChannel>();

  const saveProfile = useSaveBusinessProfile();
  const channels = useChannels({ enabled: step === 2 });
  const addChannel = useAddChannel();
  const verifyChannel = useVerifyChannel();

  const profileForm = useForm<BusinessProfileValues, unknown, BusinessProfileOutput>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: BUSINESS_PROFILE_DEFAULTS,
  });
  const [description, minValue, maxValue] = useWatch({
    control: profileForm.control,
    name: ['description', 'min_value', 'max_value'],
  });
  const channelForm = useForm<ChannelValues, unknown, ChannelOutput>({
    resolver: zodResolver(channelSchema),
    defaultValues: { type: 'email', address: '' },
  });
  const channelType = useWatch({ control: channelForm.control, name: 'type' });
  const codeForm = useForm<CodeStepValues>({
    resolver: zodResolver(codeStepSchema),
    defaultValues: { code: '' },
  });

  // A new step replaces the button that had the focus: move it to the step, not to the page top.
  const stepRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepRef.current?.focus();
  }, [step]);

  const profileErrors = profileForm.formState.errors;
  const profileBackend = splitApiError(saveProfile.error, PROFILE_FIELDS);
  const addBackend = splitApiError(addChannel.error, ['type', 'address'] as const, {
    CHANNEL_EXISTS: 'address',
  });
  const verifyBackend = splitApiError(verifyChannel.error, ['code'] as const, {
    CHANNEL_CODE_INVALID: 'code',
  });
  const listBackend = splitApiError(channels.error, []);

  const onSubmitDescription = async () => {
    if (await profileForm.trigger('description', { shouldFocus: true })) setStep(1);
  };

  const onSubmitFilters = profileForm.handleSubmit((input) => {
    saveProfile.mutate(input, {
      onSuccess: () => setStep(2),
      // The paragraph is sent with the filters: go back to it when the backend refuses it.
      onError: (error) => {
        if (splitApiError(error, PROFILE_FIELDS).fieldErrors.description) setStep(0);
      },
    });
  });

  const openCodeForm = (channel: OnboardingChannel) => {
    codeForm.reset();
    addChannel.reset();
    verifyChannel.reset();
    setVerifying(channel);
  };

  const onAddChannel = channelForm.handleSubmit((input) => {
    addChannel.mutate(input, {
      onSuccess: ({ id }) => {
        channelForm.resetField('address');
        openCodeForm({ id, ...input, verified: false });
      },
    });
  });

  const onVerifyChannel = codeForm.handleSubmit(({ code }) => {
    if (!verifying) return;
    verifyChannel.mutate({ id: verifying.id, code }, { onSuccess: () => setVerifying(undefined) });
  });

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <h1 className="text-h1 text-ink">Set up your alerts</h1>
      <StepProgress steps={STEPS} current={step} />
      <div ref={stepRef} tabIndex={-1} role="group" aria-label={STEPS[step]}>
        {step === 0 ? (
          <BusinessDescriptionStep
            field={profileForm.register('description')}
            length={description.trim().length}
            error={profileErrors.description?.message ?? profileBackend.fieldErrors.description}
            onUseExample={(text) =>
              profileForm.setValue('description', text, { shouldDirty: true, shouldValidate: true })
            }
            onSubmit={(event) => {
              event.preventDefault();
              void onSubmitDescription();
            }}
          />
        ) : step === 1 ? (
          <BusinessFiltersStep
            fields={{
              states: profileForm.register('states'),
              types: profileForm.register('types'),
              min_value: profileForm.register('min_value'),
              max_value: profileForm.register('max_value'),
            }}
            errors={{
              states: profileErrors.states?.message ?? profileBackend.fieldErrors.states,
              types: profileErrors.types?.message ?? profileBackend.fieldErrors.types,
              min_value: profileErrors.min_value?.message ?? profileBackend.fieldErrors.min_value,
              max_value: profileErrors.max_value?.message ?? profileBackend.fieldErrors.max_value,
            }}
            formError={profileBackend.formError}
            minValue={parseAmount(minValue)}
            maxValue={parseAmount(maxValue)}
            submitting={saveProfile.isPending}
            onSubmit={onSubmitFilters}
            onBack={() => {
              saveProfile.reset();
              setStep(0);
            }}
          />
        ) : (
          <ChannelsStep
            channels={channels.data?.items ?? []}
            verifying={verifying}
            type={channelType}
            typeField={channelForm.register('type')}
            addressField={channelForm.register('address')}
            codeField={codeForm.register('code')}
            errors={{
              type: addBackend.fieldErrors.type,
              address:
                channelForm.formState.errors.address?.message ?? addBackend.fieldErrors.address,
              code: codeForm.formState.errors.code?.message ?? verifyBackend.fieldErrors.code,
            }}
            formError={
              (verifying ? verifyBackend.formError : addBackend.formError) ?? listBackend.formError
            }
            submitting={addChannel.isPending || verifyChannel.isPending}
            onAdd={onAddChannel}
            onVerify={onVerifyChannel}
            onEnterCode={openCodeForm}
            onCancelVerify={() => setVerifying(undefined)}
            onFinish={() => router.push('/dashboard')}
          />
        )}
      </div>
    </div>
  );
}
