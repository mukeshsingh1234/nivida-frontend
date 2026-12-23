import { Bookmark, BookmarkCheck, History } from 'lucide-react';

import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Link } from '@/components/atoms/Link';
import { DaysLeft } from '@/components/molecules/DaysLeft';
import { FeedbackButtons, type Feedback } from '@/components/molecules/FeedbackButtons';
import { ScoreBar } from '@/components/molecules/ScoreBar';
import { formatINR } from '@/lib/format';
import { INDIAN_STATES } from '@/lib/states';

/** One item of GET /recommendations (api-contracts.md). */
export interface TenderCardData {
  tender_id: number;
  title: string;
  department: string | null;
  state: string | null;
  value: number | null;
  closing_at: string | null;
  status: 'open' | 'amended';
  score: number;
  reasons: string[];
  saved: boolean;
}

export interface TenderCardProps {
  tender: TenderCardData;
  /** Saves the tender (true) or takes it out of Saved (false). */
  onSave: (saved: boolean) => void;
  /** The user's answer; leave it out when there is none. */
  feedback?: Feedback;
  onFeedback: (feedback: Feedback) => void;
  /** The current time, for DaysLeft; only for tests and previews. */
  now?: Date;
}

const stateName = (code: string | null) =>
  INDIAN_STATES.find((state) => state.code === code)?.name ?? code;

/** One recommended tender (design-system.md, TenderCard). */
export function TenderCard({ tender, onSave, feedback, onFeedback, now }: TenderCardProps) {
  const meta = [tender.department, stateName(tender.state)].filter(Boolean).join(' · ');
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between md:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-h3">
            <Link href={`/tenders/${tender.tender_id}`}>{tender.title}</Link>
          </h2>
          {meta ? <p className="text-body-sm text-ink-muted">{meta}</p> : null}
        </div>
        <div className="shrink-0">
          <ScoreBar score={tender.score} />
        </div>
      </div>
      {tender.status === 'amended' ? (
        <div>
          <Badge tone="warning" icon={History}>
            Amended
          </Badge>
        </div>
      ) : null}
      {tender.reasons.length > 0 ? (
        <p className="text-body-sm text-ink">Why it fits: {tender.reasons.join(', ')}</p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3">
        <span className="nv-num text-label text-ink">
          {tender.value == null ? 'Value not stated' : formatINR(tender.value)}
        </span>
        {tender.closing_at ? (
          <DaysLeft closingAt={tender.closing_at} now={now} />
        ) : (
          <span className="text-body-sm text-ink-muted">Closing date not stated</span>
        )}
        <span className="md:ml-auto">
          <Button
            variant="ghost"
            size="sm"
            icon={tender.saved ? BookmarkCheck : Bookmark}
            onClick={() => onSave(!tender.saved)}
          >
            {tender.saved ? 'Remove from saved' : 'Save tender'}
            <span className="sr-only">: {tender.title}</span>
          </Button>
        </span>
      </div>
      <FeedbackButtons title={tender.title} value={feedback} onChange={onFeedback} />
    </article>
  );
}
