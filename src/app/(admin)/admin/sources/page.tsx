'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Inbox, Plus, TriangleAlert } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/atoms/Button';
import { EmptyState } from '@/components/molecules/EmptyState';
import { SourceForm } from '@/components/molecules/SourceForm';
import { SourcesTable } from '@/components/molecules/SourcesTable';
import { Toast, type ToastProps } from '@/components/molecules/Toast';
import {
  SOURCE_FORM_DEFAULTS,
  sourceFormSchema,
  useCreateSource,
  useSetSourceStatus,
  useSources,
  type Source,
  type SourceFormOutput,
  type SourceFormValues,
} from '@/features/admin';
import { CLIENT_ERROR, ApiError } from '@/lib/api-client';
import { splitApiError } from '@/lib/form-errors';

const FIELDS = ['name', 'type', 'base_url', 'schedule', 'settings'] as const;

type ToastState = Omit<ToastProps, 'onDismiss'>;

function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : CLIENT_ERROR.INTERNAL_ERROR.message;
}

/** Portal sources: list with health, add a source, pause and resume (frontend-lld.md, section 4). */
export default function SourcesPage() {
  const sources = useSources();
  const createSource = useCreateSource();
  const setStatus = useSetSourceStatus();

  // UI state only: whether the form is open and the toast on screen.
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  const form = useForm<SourceFormValues, unknown, SourceFormOutput>({
    resolver: zodResolver(sourceFormSchema),
    defaultValues: SOURCE_FORM_DEFAULTS,
  });
  const type = useWatch({ control: form.control, name: 'type' });
  const backend = splitApiError(createSource.error, FIELDS, { SOURCE_NAME_TAKEN: 'name' });
  const fieldErrors = Object.fromEntries(
    FIELDS.map((field) => [
      field,
      form.formState.errors[field]?.message ?? backend.fieldErrors[field],
    ]),
  );

  const closeForm = () => {
    setFormOpen(false);
    form.reset(SOURCE_FORM_DEFAULTS);
    createSource.reset();
  };

  const onSubmit = form.handleSubmit((input) => {
    createSource.mutate(input, {
      onSuccess: (source) => {
        closeForm();
        setToast({ tone: 'success', message: `Source added: ${source.name}.` });
      },
    });
  });

  const toggleStatus = (source: Pick<Source, 'id' | 'name' | 'status'>) => {
    const status = source.status === 'active' ? 'paused' : 'active';
    setToast(null);
    setStatus.mutate(
      { id: source.id, status },
      {
        onSuccess: () =>
          setToast({
            tone: 'success',
            message: `${status === 'paused' ? 'Paused' : 'Resumed'} ${source.name}.`,
          }),
        onError: (error) =>
          setToast({
            tone: 'danger',
            message: errorMessage(error),
            action: { label: 'Retry', onClick: () => toggleStatus(source) },
          }),
      },
    );
  };

  const items = sources.data?.items ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 text-ink">Sources</h1>
        {!formOpen && (
          <Button icon={Plus} onClick={() => setFormOpen(true)}>
            Add source
          </Button>
        )}
      </div>

      {formOpen && (
        <SourceForm
          fields={{
            name: form.register('name'),
            type: form.register('type'),
            base_url: form.register('base_url'),
            schedule: form.register('schedule'),
            settings: form.register('settings'),
          }}
          errors={fieldErrors}
          formError={backend.formError}
          type={type}
          submitting={createSource.isPending}
          onSubmit={onSubmit}
          onCancel={closeForm}
        />
      )}

      {sources.isError ? (
        <EmptyState
          icon={TriangleAlert}
          title="Could not load the sources"
          error
          action={
            <Button variant="secondary" onClick={() => void sources.refetch()}>
              Try again
            </Button>
          }
        >
          {errorMessage(sources.error)}
        </EmptyState>
      ) : !sources.isPending && items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No sources yet"
          action={
            formOpen ? undefined : <Button onClick={() => setFormOpen(true)}>Add a source</Button>
          }
        >
          Add the first portal to start collecting tenders.
        </EmptyState>
      ) : (
        <SourcesTable
          sources={items}
          loading={sources.isPending}
          pendingId={setStatus.isPending ? setStatus.variables?.id : undefined}
          onToggleStatus={toggleStatus}
        />
      )}

      {toast && <Toast {...toast} onDismiss={dismissToast} />}
    </div>
  );
}
