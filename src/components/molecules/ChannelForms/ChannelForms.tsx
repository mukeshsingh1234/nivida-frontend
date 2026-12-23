import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import { FormField } from '@/components/molecules/FormField';
import type { FieldBinding } from '@/components/molecules/shared/form';

export type ChannelType = 'whatsapp' | 'email';

export const CHANNEL_LABEL: Record<ChannelType, string> = { whatsapp: 'WhatsApp', email: 'Email' };
const TYPE_OPTIONS = [
  { value: 'email', label: CHANNEL_LABEL.email },
  { value: 'whatsapp', label: CHANNEL_LABEL.whatsapp },
];

export interface AddChannelFormProps {
  /** The type chosen now: the address label and keyboard follow it. */
  type: ChannelType;
  typeField: FieldBinding<HTMLSelectElement>;
  addressField: FieldBinding;
  errors?: { type?: string; address?: string };
  submitting?: boolean;
  /** "Send code" is the main action of the view. */
  primary?: boolean;
  onAdd: FormEventHandler<HTMLFormElement>;
}

/** Adds WhatsApp or email; the backend then sends a code to it. Props only. */
export function AddChannelForm({
  type,
  typeField,
  addressField,
  errors = {},
  submitting = false,
  primary = false,
  onAdd,
}: AddChannelFormProps) {
  const whatsapp = type === 'whatsapp';
  return (
    <form noValidate onSubmit={onAdd} className="flex flex-col gap-4">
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
          variant={primary ? 'primary' : 'secondary'}
          loading={submitting}
          loadingLabel="Sending code…"
        >
          Send code
        </Button>
      </div>
    </form>
  );
}

export interface VerifyChannelFormProps {
  channel: { type: ChannelType; address: string };
  codeField: FieldBinding;
  error?: string;
  submitting?: boolean;
  onVerify: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
}

/** Asks for the 6-digit code sent to a channel. Props only. */
export function VerifyChannelForm({
  channel,
  codeField,
  error,
  submitting = false,
  onVerify,
  onCancel,
}: VerifyChannelFormProps) {
  return (
    <form noValidate onSubmit={onVerify} className="flex flex-col gap-4">
      <FormField
        label="6-digit code"
        help={`Sent to ${channel.address} on ${CHANNEL_LABEL[channel.type]}.`}
        error={error}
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
        <Button variant="ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
