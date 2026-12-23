import type { FormEventHandler } from 'react';

import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { StepCard, type FieldBinding } from '@/components/molecules/shared/form';

export interface AccountFormProps {
  /** The sign-in email; the API can't change it. */
  email: string;
  nameField: FieldBinding;
  phoneField: FieldBinding;
  errors?: { name?: string; phone?: string };
  formError?: string;
  submitting?: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

/** Name and mobile number of the signed-in user. Props only. */
export function AccountForm({
  email,
  nameField,
  phoneField,
  errors = {},
  formError,
  submitting = false,
  onSubmit,
}: AccountFormProps) {
  return (
    <StepCard
      id="account-title"
      title="Your account"
      intro={`You sign in with ${email}.`}
      formError={formError}
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Name" help="Optional." error={errors.name}>
            {(field) => (
              <Input {...field} {...nameField} autoComplete="name" placeholder="Rakesh Sharma" />
            )}
          </FormField>
          <FormField
            label="Mobile number"
            help="Optional. Alerts go to the channels in Settings, not to this number."
            error={errors.phone}
          >
            {(field) => (
              <Input
                {...field}
                {...phoneField}
                type="tel"
                autoComplete="tel"
                placeholder="9876543210"
              />
            )}
          </FormField>
        </div>
        <div>
          <Button type="submit" variant="secondary" loading={submitting} loadingLabel="Saving…">
            Save account
          </Button>
        </div>
      </form>
    </StepCard>
  );
}
