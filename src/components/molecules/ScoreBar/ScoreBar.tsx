export interface ScoreBarProps {
  /** Recommendation score from 0 to 1. */
  score: number;
}

function clamp(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(1, Math.max(0, score));
}

/** How well a tender fits: brand-blue bar and "88% match". Never red or green. */
export function ScoreBar({ score }: ScoreBarProps) {
  const value = clamp(score);
  const percent = Math.round(value * 100);
  return (
    <span className="inline-flex items-center gap-2">
      {/* The text says the same, so the bar is hidden from screen readers. */}
      <meter className="nv-scorebar" min={0} max={1} value={value} aria-hidden="true" />
      <span className="nv-num whitespace-nowrap text-label text-ink">{percent}% match</span>
    </span>
  );
}
