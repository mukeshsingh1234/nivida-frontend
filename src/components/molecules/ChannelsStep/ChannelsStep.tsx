import { CircleCheck, Clock } from 'lucide-react';
import type { FormEventHandler } from 'react';

import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import {
  AddChannelForm,
  CHANNEL_LABEL,
  VerifyChannelForm,
  type ChannelType,
} from '@/components/molecules/ChannelForms';
import { StepCard, type FieldBinding } from '@/components/molecules/shared/form';

/** The part of a channel of GET /me/channels this step shows. */
export interface OnboardingChannel {
  id: number;
  type: ChannelType;
  address: string;
  verified: boolean;
}

export interface ChannelsStepProps {
  channels: OnboardingChannel[];
  /** The channel a code was just sent to: shows the code form instead of the add form. */
  verifying?: OnboardingChannel;
  /** The type chosen now: the address label and keyboard follow it. */
  type: ChannelType;
  typeField: FieldBinding<HTMLSelectElement>;
  addressField: FieldBinding;
  codeField: FieldBinding;
  errors?: { type?: string; address?: string; code?: string };
  formError?: string;
  submitting?: boolean;
  onAdd: FormEventHandler<HTMLFormElement>;
  onVerify: FormEventHandler<HTMLFormElement>;
  /** Opens the code form again for a channel that is not verified yet. */
  onEnterCode: (channel: OnboardingChannel) => void;
  /** Leaves the code form without verifying. */
  onCancelVerify: () => void;
  onFinish: () => void;
}

/** Step 3 of onboarding: where alerts go, each address checked with a code. Props only. */
export function ChannelsStep({
  channels,
  verifying,
  type,
  typeField,
  addressField,
  codeField,
  errors = {},
  formError,
  submitting = false,
  onAdd,
  onVerify,
  onEnterCode,
  onCancelVerify,
  onFinish,
}: ChannelsStepProps) {
  const anyVerified = channels.some((channel) => channel.verified);
  return (
    <StepCard
      id="channels-title"
      title="Where should we send alerts?"
      intro="Add WhatsApp or email. We send a 6-digit code to check it is yours."
      formError={formError}
    >
      {channels.length > 0 ? (
        <ul
          aria-label="Your channels"
          className="divide-y divide-border rounded-lg border border-border"
        >
          {channels.map((channel) => (
            <li
              key={channel.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 text-body text-ink"
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-label">{CHANNEL_LABEL[channel.type]}</span>
                <span className="break-all text-body-sm text-ink-muted">{channel.address}</span>
              </span>
              {channel.verified ? (
                <Badge tone="success" icon={CircleCheck}>
                  Verified
                </Badge>
              ) : (
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone="warning" icon={Clock}>
                    Not verified
                  </Badge>
                  {verifying ? null : (
                    <Button variant="secondary" size="sm" onClick={() => onEnterCode(channel)}>
                      Enter code
                    </Button>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {verifying ? (
        <VerifyChannelForm
          key="verify"
          channel={verifying}
          codeField={codeField}
          error={errors.code}
          submitting={submitting}
          onVerify={onVerify}
          onCancel={onCancelVerify}
        />
      ) : (
        <>
          <AddChannelForm
            key="add"
            type={type}
            typeField={typeField}
            addressField={addressField}
            errors={errors}
            submitting={submitting}
            primary={!anyVerified}
            onAdd={onAdd}
          />
          <div className="flex flex-col items-start gap-2 border-t border-border pt-4">
            {anyVerified ? null : (
              <p className="text-body-sm text-ink-muted">
                Without a verified channel you get no alerts. You can add one later in Settings.
              </p>
            )}
            <Button
              variant={anyVerified ? 'primary' : 'ghost'}
              onClick={onFinish}
              disabled={submitting}
            >
              {anyVerified ? 'Go to dashboard' : 'Skip for now'}
            </Button>
          </div>
        </>
      )}
    </StepCard>
  );
}
