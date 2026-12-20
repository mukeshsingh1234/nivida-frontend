import { CircleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

import { Icon } from '@/components/atoms/Icon';
import { cn } from '@/lib/cn';

/** Props to spread on the control so the label, help and error are connected to it. */
export interface FieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  invalid: boolean;
}

export interface FormFieldProps {
  label: string;
  /** Help text under the control (caption, ink-muted). Replaced by the error when there is one. */
  help?: string;
  /** From the zod schema or a backend 422; says what to do next. */
  error?: string;
  /** Use a fieldset and legend, for a group of checkboxes. */
  group?: boolean;
  /** Fixed id for the control; generated when left out. */
  id?: string;
  children: (control: FieldControlProps) => ReactNode;
}

/** Label + control + help or error. Every form control in Nivida sits in a FormField. */
export function FormField({ label, help, error, group = false, id, children }: FormFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const messageId = `${controlId}-message`;
  const message = error ?? help;
  const describedBy = message ? messageId : undefined;

  const messageNode = message && (
    <p
      id={messageId}
      className={cn(
        'flex items-center gap-1 text-caption',
        error ? 'text-danger' : 'text-ink-muted',
      )}
    >
      {error && <Icon icon={CircleAlert} size="sm" />}
      {message}
    </p>
  );

  if (group) {
    return (
      <fieldset aria-describedby={describedBy} className="flex flex-col gap-2">
        <legend className="mb-2 text-label text-ink">{label}</legend>
        {children({ id: controlId, 'aria-describedby': describedBy, invalid: Boolean(error) })}
        {messageNode}
      </fieldset>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={controlId} className="text-label text-ink">
        {label}
      </label>
      {children({ id: controlId, 'aria-describedby': describedBy, invalid: Boolean(error) })}
      {messageNode}
    </div>
  );
}
