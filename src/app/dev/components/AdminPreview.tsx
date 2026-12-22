'use client';

import { Inbox } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { EmptyState } from '@/components/molecules/EmptyState';
import { RunsTable, type RunRow } from '@/components/molecules/RunsTable';
import { SourceForm, type SourceFieldBinding } from '@/components/molecules/SourceForm';
import { SourcesTable, type SourceRow } from '@/components/molecules/SourcesTable';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { Toast } from '@/components/molecules/Toast';

import { Section } from './Section';

/** Development-only preview of the Phase 2 molecules; they take callbacks, so this is a client component. */

const noop = () => undefined;
const binding = (name: string): SourceFieldBinding => ({
  name,
  onChange: noop,
  onBlur: noop,
  ref: noop,
});

const SOURCES: SourceRow[] = [
  {
    id: 3,
    name: 'uktenders',
    type: 'website',
    base_url: 'https://uktenders.gov.in',
    schedule: '0 */2 * * *',
    status: 'active',
    next_run_at: '2026-12-18T08:00:00Z',
    last_success_at: '2026-12-18T06:00:04Z',
    last_run: { status: 'ok', found: 41, new: 6 },
  },
  {
    id: 4,
    name: 'gem',
    type: 'api_json',
    base_url: 'https://gem.gov.in',
    schedule: '30 */3 * * *',
    status: 'paused',
    next_run_at: null,
    last_success_at: '2026-12-17T03:00:00Z',
    last_run: { status: 'blocked', found: 0, new: 0 },
  },
];

const RUNS: RunRow[] = [
  {
    id: 7781,
    started_at: '2026-12-18T06:00:00Z',
    finished_at: '2026-12-18T06:00:04Z',
    status: 'ok',
    detail: 'ok',
    found: 41,
    new: 6,
    error: null,
  },
  {
    id: 7780,
    started_at: '2026-12-18T04:00:00Z',
    finished_at: '2026-12-18T04:00:09Z',
    status: 'layout_changed',
    detail: 'layout_changed',
    found: 0,
    new: 0,
    error: 'The tender table was not found on the page.',
  },
];

export function AdminPreview() {
  const [toast, setToast] = useState<'success' | 'danger' | null>(null);
  return (
    <>
      <Section title="StatusBadge">
        <div className="flex flex-wrap gap-2">
          <StatusBadge kind="source" status="active" />
          <StatusBadge kind="source" status="paused" />
          <StatusBadge kind="run" status="ok" />
          <StatusBadge kind="run" status="failed" />
          <StatusBadge kind="run" status="blocked" />
          <StatusBadge kind="run" status="layout_changed" />
          <StatusBadge kind="run" status={null} />
        </div>
      </Section>

      <Section title="EmptyState">
        <EmptyState icon={Inbox} title="No sources yet" action={<Button>Add a source</Button>}>
          Add the first portal to start collecting tenders.
        </EmptyState>
      </Section>

      <Section title="Toast">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setToast('success')}>
            Show success toast
          </Button>
          <Button variant="secondary" onClick={() => setToast('danger')}>
            Show error toast
          </Button>
        </div>
        {toast && (
          <Toast
            tone={toast}
            message={
              toast === 'success' ? 'Source added: cppp.' : 'Could not pause gem. Try again.'
            }
            action={
              toast === 'danger' ? { label: 'Retry', onClick: () => setToast(null) } : undefined
            }
            onDismiss={() => setToast(null)}
          />
        )}
      </Section>

      <Section title="SourcesTable">
        <SourcesTable sources={SOURCES} pendingId={4} onToggleStatus={noop} />
        <SourcesTable sources={[]} loading onToggleStatus={noop} />
      </Section>

      <Section title="SourceForm">
        <SourceForm
          fields={{
            name: binding('name'),
            type: binding('type'),
            base_url: binding('base_url'),
            schedule: binding('schedule'),
            settings: binding('settings'),
          }}
          type="website"
          errors={{ schedule: 'schedule must be a valid cron expression.' }}
          onSubmit={(event) => event.preventDefault()}
          onCancel={noop}
        />
      </Section>

      <Section title="RunsTable">
        <RunsTable runs={RUNS} hasMore onLoadMore={noop} />
      </Section>
    </>
  );
}
