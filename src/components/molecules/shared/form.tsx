import { CircleAlert } from 'lucide-react';
import type { ChangeEventHandler, FocusEventHandler, ReactNode, Ref } from 'react';

import { Icon } from '@/components/atoms/Icon';

/** What a form library such as React Hook Form's register() puts on a control. */
export interface FieldBinding<T extends HTMLElement = HTMLInputElement> {
  name: string;
  onChange: ChangeEventHandler<T>;
  onBlur: FocusEventHandler<T>;
  ref: Ref<T>;
}

/** An error that belongs to no field, worded as the backend sent it. */
export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-lg bg-danger-bg p-3 text-body-sm text-danger"
    >
      <Icon icon={CircleAlert} />
      {children}
    </p>
  );
}

/** The card of one onboarding step: h2, one sentence, any form error, then the step. */
export function StepCard({
  id,
  title,
  intro,
  formError,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  formError?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-h2 text-ink">
          {title}
        </h2>
        <p className="text-body text-ink-muted">{intro}</p>
      </div>
      <FormError>{formError}</FormError>
      {children}
    </section>
  );
}
