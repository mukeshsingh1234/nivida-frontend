'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { Skeleton } from '@/components/atoms/Skeleton';
import { AddChannelForm, VerifyChannelForm } from '@/components/molecules/ChannelForms';
import { ChannelList, type ChannelListItem } from '@/components/molecules/ChannelList';
import { ConfirmAction } from '@/components/molecules/ConfirmAction';
import { StepCard } from '@/components/molecules/shared/form';
import { Toast } from '@/components/molecules/Toast';
import { codeStepSchema, type CodeStepValues } from '@/features/auth';
import { useResetFeedback } from '@/features/feedback';
import {
  channelSchema,
  useAddChannel,
  useChannels,
  useRemoveChannel,
  useUpdateChannels,
  useVerifyChannel,
  type ChannelChange,
  type ChannelOutput,
  type ChannelValues,
} from '@/features/onboarding';
import { ApiError, CLIENT_ERROR } from '@/lib/api-client';
import { splitApiError } from '@/lib/form-errors';

const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;

/** Alert channels and learned preferences (frontend-lld.md, section 4). */
export default function SettingsPage() {
  const channels = useChannels();
  const addChannel = useAddChannel();
  const verifyChannel = useVerifyChannel();
  const removeChannel = useRemoveChannel();
  const updateChannels = useUpdateChannels();
  const resetFeedback = useResetFeedback();

  // UI state: which form or question is open, and the message about the last action.
  const [verifying, setVerifying] = useState<Pick<ChannelListItem, 'id' | 'type' | 'address'>>();
  const [removingId, setRemovingId] = useState<number>();
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'danger'; message: string }>();
  const closeNotice = useCallback(() => setNotice(undefined), []);
  const done = (message: string) => setNotice({ tone: 'success', message });
  const onError = (error: unknown) => setNotice({ tone: 'danger', message: errorMessage(error) });

  const channelForm = useForm<ChannelValues, unknown, ChannelOutput>({
    resolver: zodResolver(channelSchema),
    defaultValues: { type: 'email', address: '' },
  });
  const channelType = useWatch({ control: channelForm.control, name: 'type' });
  const codeForm = useForm<CodeStepValues>({
    resolver: zodResolver(codeStepSchema),
    defaultValues: { code: '' },
  });
  const addBackend = splitApiError(addChannel.error, ['type', 'address'] as const, {
    CHANNEL_EXISTS: 'address',
  });
  const verifyBackend = splitApiError(verifyChannel.error, ['code'] as const, {
    CHANNEL_CODE_INVALID: 'code',
  });

  const openCodeForm = (channel: Pick<ChannelListItem, 'id' | 'type' | 'address'>) => {
    codeForm.reset();
    addChannel.reset();
    verifyChannel.reset();
    setVerifying(channel);
  };
  const onAdd = channelForm.handleSubmit((input) => {
    addChannel.mutate(input, {
      onSuccess: ({ id }) => {
        channelForm.resetField('address');
        openCodeForm({ id, ...input });
      },
    });
  });
  const onVerify = codeForm.handleSubmit(({ code }) => {
    if (!verifying) return;
    verifyChannel.mutate(
      { id: verifying.id, code },
      {
        onSuccess: () => {
          setVerifying(undefined);
          done('Channel verified. Alerts are on.');
        },
      },
    );
  });
  const onChange = (ids: number[], change: ChannelChange, message?: string) => {
    closeNotice();
    updateChannels.mutate(
      { ids, change },
      { onSuccess: () => (message ? done(message) : undefined), onError },
    );
  };
  const onRemove = ({ id }: ChannelListItem) => {
    closeNotice();
    removeChannel.mutate(id, {
      onSuccess: () => {
        setRemovingId(undefined);
        if (verifying?.id === id) setVerifying(undefined);
        done('Channel removed.');
      },
      onError,
    });
  };
  const onReset = () => {
    closeNotice();
    resetFeedback.mutate(undefined, {
      onSuccess: () => {
        setResetOpen(false);
        done('Done. Matching now uses only your business profile.');
      },
      onError,
    });
  };

  const items = channels.data?.items;
  const on = items?.filter((channel) => channel.enabled) ?? [];

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 text-ink">Settings</h1>
        <p className="text-body">
          <Link href="/settings/profile">Edit your business and account</Link>
        </p>
      </div>
      <StepCard
        id="alerts-title"
        title="Alerts"
        intro="Where new tenders that fit you are sent."
        formError={verifying ? verifyBackend.formError : addBackend.formError}
      >
        {channels.isPending ? (
          // About as high as the form that replaces it, so the section below does not jump.
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading your channels"
            className="flex flex-col gap-3"
          >
            {[1, 2, 3, 4, 5, 6].map((row) => (
              <div key={row} className={row > 4 ? 'h-10 md:hidden' : 'h-10'}>
                <Skeleton shape="block" />
              </div>
            ))}
          </div>
        ) : !items ? (
          <div role="alert" className="flex flex-col items-start gap-2">
            <p className="text-body-sm text-danger">{errorMessage(channels.error)}</p>
            <Button variant="outline" size="sm" onClick={() => void channels.refetch()}>
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="text-body text-ink-muted">
            You have no channels yet. Add one to get alerts.
          </p>
        ) : (
          <>
            <ChannelList
              channels={items}
              onToggle={({ id }, enabled) => onChange([id], { enabled })}
              onTimingChange={({ id }, timing) => onChange([id], { timing })}
              onEnterCode={openCodeForm}
              removingId={removingId}
              onRemovingChange={setRemovingId}
              onRemove={onRemove}
              removeBusy={removeChannel.isPending}
            />
            {on.length > 0 ? (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onChange(
                      on.map(({ id }) => id),
                      { enabled: false },
                      'All alerts are off.',
                    )
                  }
                >
                  Stop all alerts
                </Button>
              </div>
            ) : null}
          </>
        )}
        {items ? (
          <div className="border-t border-border pt-4">
            {verifying ? (
              <VerifyChannelForm
                key="verify"
                channel={verifying}
                codeField={codeForm.register('code')}
                error={codeForm.formState.errors.code?.message ?? verifyBackend.fieldErrors.code}
                submitting={verifyChannel.isPending}
                onVerify={onVerify}
                onCancel={() => setVerifying(undefined)}
              />
            ) : (
              <AddChannelForm
                key="add"
                type={channelType}
                typeField={channelForm.register('type')}
                addressField={channelForm.register('address')}
                errors={{
                  type: addBackend.fieldErrors.type,
                  address:
                    channelForm.formState.errors.address?.message ?? addBackend.fieldErrors.address,
                }}
                submitting={addChannel.isPending}
                primary
                onAdd={onAdd}
              />
            )}
          </div>
        ) : null}
      </StepCard>
      <StepCard
        id="learning-title"
        title="Learned preferences"
        intro="Your Relevant and Not relevant answers change which tenders you see."
      >
        <ConfirmAction
          label="Reset learned preferences"
          question="Clear all your answers? Matching goes back to your business profile only. This can't be undone."
          confirmLabel="Clear my answers"
          open={resetOpen}
          onOpenChange={setResetOpen}
          onConfirm={onReset}
          busy={resetFeedback.isPending}
          busyLabel="Clearing…"
        />
      </StepCard>
      {notice ? (
        <Toast tone={notice.tone} message={notice.message} onDismiss={closeNotice} />
      ) : null}
    </div>
  );
}
