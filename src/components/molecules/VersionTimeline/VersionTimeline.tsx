import { formatDateIST } from '@/lib/format';

/** One amendment as GET /tenders/{id} returns it: when, and the AI change note. */
export interface Amendment {
  at: string;
  change: string;
}

export interface VersionTimelineProps {
  amendments: Amendment[];
}

/** What changed in a tender since it was published, newest first (design-system.md, VersionTimeline). */
export function VersionTimeline({ amendments }: VersionTimelineProps) {
  if (amendments.length === 0) {
    return <p className="text-body-sm text-ink-muted">No changes since it was published.</p>;
  }
  const newestFirst = [...amendments].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <ol className="border-l border-border">
      {newestFirst.map((amendment, index) => (
        <li key={`${amendment.at}-${index}`} className="relative pb-4 pl-5 last:pb-0">
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 h-2 w-2 -translate-x-1/2 rounded-full bg-warning"
          />
          <time dateTime={amendment.at} className="block text-body-sm font-semibold text-ink">
            {formatDateIST(amendment.at)}
          </time>
          <p className="text-body text-ink">{amendment.change}</p>
        </li>
      ))}
    </ol>
  );
}
