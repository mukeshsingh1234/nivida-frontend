import { Clock } from 'lucide-react';
import { useId } from 'react';

import { Icon } from '@/components/atoms/Icon';
import { ScoreBar } from '@/components/molecules/ScoreBar';

/** What a user writes and the tender it finds, marked as an example (design-system.md). */
export function ExampleMatch() {
  const captionId = useId();
  return (
    <figure
      aria-labelledby={captionId}
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm md:p-5"
    >
      <figcaption id={captionId} className="text-label text-ink-muted">
        Example
      </figcaption>
      <div className="flex flex-col gap-1">
        <p className="text-label text-ink">You write</p>
        <blockquote className="rounded-md bg-surface-muted p-3 text-body text-ink">
          We are a Class A civil contractor in Dehradun doing road and building work up to 5 crore.
        </blockquote>
      </div>
      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <p className="text-label text-ink">Nivida finds</p>
        <p className="text-h3 text-ink">Construction of RCC road, km 12 to 18, Vikasnagar</p>
        <ScoreBar score={0.87} />
        <p className="text-body-sm text-ink">
          Why it fits: road work, Dehradun district, value in your range
        </p>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-body-sm text-ink-muted">
          <span className="nv-num text-label text-ink">Rs 24.50 lakh</span>
          <span className="flex items-center gap-1">
            <Icon icon={Clock} size="sm" />
            Closes in 14 days
          </span>
        </p>
      </div>
    </figure>
  );
}
