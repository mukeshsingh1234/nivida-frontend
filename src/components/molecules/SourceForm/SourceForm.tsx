import { CircleAlert } from 'lucide-react';
import type { ChangeEventHandler, FocusEventHandler, FormEventHandler, Ref } from 'react';

import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { Input } from '@/components/atoms/Input';
import { Select } from '@/components/atoms/Select';
import { Textarea } from '@/components/atoms/Textarea';
import { FormField } from '@/components/molecules/FormField';

type Field = 'name' | 'type' | 'base_url' | 'schedule' | 'settings';
type FieldElement = HTMLInputElement & HTMLSelectElement & HTMLTextAreaElement;

/** What a form library such as React Hook Form's register() puts on a control. */
export interface SourceFieldBinding {
  name: string;
  onChange: ChangeEventHandler<FieldElement>;
  onBlur: FocusEventHandler<FieldElement>;
  ref: Ref<FieldElement>;
}

export interface SourceFormProps {
  fields: Record<Field, SourceFieldBinding>;
  /** Zod, a backend 422, or SOURCE_NAME_TAKEN under name. */
  errors?: Partial<Record<Field, string>>;
  /** Any other backend error, shown as it is. */
  formError?: string;
  /** The type chosen now: the settings help and example follow it. */
  type: 'website' | 'api_json';
  submitting?: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
}

const TYPE_OPTIONS = [
  { value: 'website', label: 'Website' },
  { value: 'api_json', label: 'JSON API' },
];

/** Keys each collector reads (collector.md, Plugins); the website example is from api-contracts.md. */
const SETTINGS_HINT: Record<SourceFormProps['type'], { help: string; placeholder: string }> = {
  website: {
    help: 'CSS selectors and paging the website collector reads, as a JSON object. Leave empty for {}.',
    placeholder: '{ "list_selector": "#activeTenders tr", "pages": 3 }',
  },
  api_json: {
    help: 'The JSON paths of the field map the JSON API collector reads, as a JSON object. Leave empty for {}.',
    placeholder: '{ }',
  },
};

/** Adds a portal source on /admin/sources (design-system.md, SourceForm). Props only. */
export function SourceForm({
  fields,
  errors = {},
  formError,
  type,
  submitting = false,
  onSubmit,
  onCancel,
}: SourceFormProps) {
  const hint = SETTINGS_HINT[type];
  return (
    <section
      aria-labelledby="source-form-title"
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm md:p-5"
    >
      <h2 id="source-form-title" className="text-h2 text-ink">
        Add a source
      </h2>

      {formError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-danger-bg p-3 text-body-sm text-danger"
        >
          <Icon icon={CircleAlert} />
          {formError}
        </p>
      )}

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            label="Name"
            help="A short name for the portal, for example cppp."
            error={errors.name}
          >
            {(field) => <Input {...field} {...fields.name} autoComplete="off" />}
          </FormField>
          <FormField label="Type" error={errors.type}>
            {(field) => <Select {...field} {...fields.type} options={TYPE_OPTIONS} />}
          </FormField>
        </div>
        <FormField label="Base URL" error={errors.base_url}>
          {(field) => (
            <Input
              {...field}
              {...fields.base_url}
              type="url"
              placeholder="https://eprocure.gov.in"
            />
          )}
        </FormField>
        <FormField
          label="Schedule"
          help="For example 0 */2 * * * runs every two hours (UTC)."
          error={errors.schedule}
        >
          {(field) => (
            <Input
              {...field}
              {...fields.schedule}
              mono
              autoComplete="off"
              placeholder="0 */2 * * *"
            />
          )}
        </FormField>
        <FormField label="Settings" help={hint.help} error={errors.settings}>
          {(field) => (
            <Textarea
              {...field}
              {...fields.settings}
              mono
              spellCheck={false}
              placeholder={hint.placeholder}
            />
          )}
        </FormField>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" loading={submitting} loadingLabel="Adding source…">
            Add source
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
