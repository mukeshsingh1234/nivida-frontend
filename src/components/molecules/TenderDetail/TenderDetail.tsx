import { Ban, CircleHelp, History, Lock } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/atoms/Badge';
import { Link } from '@/components/atoms/Link';
import { DaysLeft } from '@/components/molecules/DaysLeft';
import {
  DocumentsList,
  isLockedDocument,
  type TenderDocument,
} from '@/components/molecules/DocumentsList';
import { VersionTimeline, type Amendment } from '@/components/molecules/VersionTimeline';
import { formatDateIST, formatINR } from '@/lib/format';

/** tender_status (architecture.md). */
export type TenderStatus =
  'received' | 'open' | 'amended' | 'closed' | 'cancelled' | 'awarded' | 'failed';

/**
 * A tender as GET /tenders/{id} returns it (api-contracts.md, Tenders). Fields the contract does
 * not promise are nullable; the page shows "Not stated" for them (frontend-lld.md, section 4).
 */
export interface TenderDetailData {
  id: number;
  title: string;
  nit_number: string | null;
  department: string | null;
  state: string | null;
  value: number | null;
  emd: number | null;
  tender_fee: number | null;
  published_at: string | null;
  closing_at: string | null;
  bid_opening_at: string | null;
  completion_period_days: number | null;
  status: TenderStatus;
  summary: string | null;
  eligibility: string[];
  notable_points: { title: string; detail: string; page: number | null }[];
  other_facts: { label: string; value: string; page: number | null }[];
  low_confidence_fields: string[];
  documents: TenderDocument[];
  sources: { portal: string; url: string }[];
  amendments: Amendment[];
}

export interface TenderDetailProps {
  tender: TenderDetailData;
  /** The current time, for DaysLeft; only for tests and previews. */
  now?: Date;
}

export const VERIFY_NOTE =
  'Fields marked Verify were read by AI with less certainty. Check them in the documents.';

function Verify() {
  return (
    <Badge tone="neutral" icon={CircleHelp}>
      Verify
    </Badge>
  );
}

function NotStated() {
  return <span className="text-ink-muted">Not stated</span>;
}

function Section({
  title,
  verify,
  children,
}: {
  title: string;
  verify?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex flex-wrap items-center gap-2 text-h2 text-ink">
        {title}
        {verify ? <Verify /> : null}
      </h2>
      {children}
    </section>
  );
}

function PageRef({ page }: { page: number | null }) {
  if (page == null) return null;
  return <span className="text-caption text-ink-muted">Page {page}</span>;
}

/** The whole tender on /tenders/[id] (design-system.md, TenderDetail). */
export function TenderDetail({ tender, now }: TenderDetailProps) {
  const unsure = new Set(tender.low_confidence_fields);
  const locked = tender.documents.some(isLockedDocument);
  const meta = [tender.department, tender.state].filter(Boolean).join(' · ');

  const facts: { key: string; label: string; value: ReactNode }[] = [
    { key: 'value', label: 'Value', value: tender.value == null ? null : formatINR(tender.value) },
    { key: 'emd', label: 'EMD', value: tender.emd == null ? null : formatINR(tender.emd) },
    {
      key: 'tender_fee',
      label: 'Tender fee',
      value: tender.tender_fee == null ? null : formatINR(tender.tender_fee, { exact: true }),
    },
    {
      key: 'closing_at',
      label: 'Closes',
      value: tender.closing_at ? (
        <span className="flex flex-col gap-1">
          <time dateTime={tender.closing_at}>{formatDateIST(tender.closing_at)}</time>
          <DaysLeft closingAt={tender.closing_at} now={now} />
        </span>
      ) : null,
    },
    {
      key: 'bid_opening_at',
      label: 'Bid opening',
      value: tender.bid_opening_at ? (
        <time dateTime={tender.bid_opening_at}>{formatDateIST(tender.bid_opening_at)}</time>
      ) : null,
    },
    {
      key: 'published_at',
      label: 'Published',
      value: tender.published_at ? (
        <time dateTime={tender.published_at}>
          {formatDateIST(tender.published_at, { withTime: false })}
        </time>
      ) : null,
    },
    {
      key: 'completion_period_days',
      label: 'Completion period',
      value:
        tender.completion_period_days == null
          ? null
          : `${tender.completion_period_days} ${tender.completion_period_days === 1 ? 'day' : 'days'}`,
    },
  ];
  const anyUnsure = tender.low_confidence_fields.length > 0;

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h1 text-ink">{tender.title}</h1>
        {meta || tender.nit_number ? (
          <p className="text-body-sm text-ink-muted">
            {meta}
            {meta && tender.nit_number ? ' · ' : null}
            {tender.nit_number ? (
              <span className="font-mono text-mono">{tender.nit_number}</span>
            ) : null}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {tender.amendments.length > 0 ? (
            <Badge tone="warning" icon={History}>
              Amended
            </Badge>
          ) : null}
          {locked ? (
            <Badge tone="locked" icon={Lock}>
              Documents locked
            </Badge>
          ) : null}
          {tender.status === 'cancelled' ? (
            <Badge tone="danger" icon={Ban}>
              Cancelled
            </Badge>
          ) : null}
          {tender.status === 'closed' ? <Badge>Closed</Badge> : null}
          {tender.status === 'awarded' ? <Badge>Awarded</Badge> : null}
        </div>
      </header>

      {anyUnsure ? <p className="text-body-sm text-ink-muted">{VERIFY_NOTE}</p> : null}

      <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm md:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.key} className="flex flex-col gap-1">
            <dt className="text-label text-ink-muted">{fact.label}</dt>
            <dd className="nv-num flex flex-wrap items-center gap-2 text-body text-ink">
              {fact.value ?? <NotStated />}
              {unsure.has(fact.key) ? <Verify /> : null}
            </dd>
          </div>
        ))}
      </dl>

      <Section title="Summary" verify={unsure.has('summary')}>
        {tender.summary ? <p className="text-body text-ink">{tender.summary}</p> : <NotStated />}
      </Section>

      {tender.notable_points.length > 0 ? (
        <Section title="Worth knowing" verify={unsure.has('notable_points')}>
          <ul className="flex flex-col gap-3">
            {tender.notable_points.map((point, index) => (
              <li key={`${point.title}-${index}`} className="flex flex-col gap-1">
                <span className="text-body font-semibold text-ink">{point.title}</span>
                <span className="text-body-sm text-ink">{point.detail}</span>
                <PageRef page={point.page} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {tender.eligibility.length > 0 ? (
        <Section title="Eligibility" verify={unsure.has('eligibility')}>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-body text-ink">
            {tender.eligibility.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      {tender.other_facts.length > 0 ? (
        <Section title="More details" verify={unsure.has('other_facts')}>
          <dl className="grid gap-3 md:grid-cols-2">
            {tender.other_facts.map((fact, index) => (
              <div key={`${fact.label}-${index}`} className="flex flex-col gap-1">
                <dt className="text-label text-ink-muted">{fact.label}</dt>
                <dd className="flex flex-wrap items-baseline gap-2 text-body text-ink">
                  {fact.value}
                  <PageRef page={fact.page} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}

      <Section title="Documents">
        <DocumentsList documents={tender.documents} portal={tender.sources[0]?.portal} />
      </Section>

      <Section title="Changes">
        <VersionTimeline amendments={tender.amendments} />
      </Section>

      {tender.sources.length > 0 ? (
        <Section title="Published on">
          <ul className="flex flex-col gap-1 text-body">
            {tender.sources.map((source) => (
              <li key={source.url}>
                <Link href={source.url} external>
                  {source.portal}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  );
}
