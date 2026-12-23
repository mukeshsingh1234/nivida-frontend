import { CircleCheck, Clock } from 'lucide-react';
import type { FormEventHandler } from 'react';

import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import { FormField } from '@/components/molecules/FormField';
import { StepCard, type FieldBinding } from '@/components/molecules/shared/form';

export type ChannelType = 'whatsapp' | 'email';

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

const TYPE_LABEL: Record<ChannelType, string> = { whatsapp: 'WhatsApp', email: 'Email' };
const TYPE_OPTIONS = [
  { value: 'whatsapp', label: TYPE_LABEL.whatsapp },
  { value: 'email', label: TYPE_LABEL.email },
];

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
  const whatsapp = type === 'whatsapp';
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
                <span className="text-label">{TYPE_LABEL[channel.type]}</span>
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
        <form key="verify" noValidate onSubmit={onVerify} className="flex flex-col gap-4">
          <FormField
            label="6-digit code"
            help={`Sent to ${verifying.address} on ${TYPE_LABEL[verifying.type]}.`}
            error={errors.code}
          >
            {(field) => (
              <Input
                {...field}
                {...codeField}
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                placeholder="551023"
              />
            )}
          </FormField>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={submitting} loadingLabel="Verifying…">
              Verify
            </Button>
            <Button variant="ghost" onClick={onCancelVerify} disabled={submitting}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <form key="add" noValidate onSubmit={onAdd} className="flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Send alerts on" error={errors.type}>
                {(field) => <Select {...field} {...typeField} options={TYPE_OPTIONS} />}
              </FormField>
              <FormField
                label={whatsapp ? 'WhatsApp number' : 'Email address'}
                help={whatsapp ? 'A 10-digit Indian mobile number.' : undefined}
                error={errors.address}
              >
                {(field) => (
                  <Input
                    {...field}
                    {...addressField}
                    type={whatsapp ? 'tel' : 'email'}
                    autoComplete={whatsapp ? 'tel' : 'email'}
                    placeholder={whatsapp ? '9876543210' : 'owner@sharmabuilders.in'}
                  />
                )}
              </FormField>
            </div>
            <div>
              <Button
                type="submit"
                variant={anyVerified ? 'secondary' : 'primary'}
                loading={submitting}
                loadingLabel="Sending code…"
              >
                Send code
              </Button>
            </div>
          </form>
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
