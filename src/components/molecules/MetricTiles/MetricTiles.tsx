import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { Icon } from '@/components/atoms/Icon';
import { cn } from '@/lib/cn';

export interface MetricTile {
  label: string;
  value: string;
  /** What it means or where to look; may hold a Link. */
  note?: ReactNode;
  /** Something needs a look: the value turns danger and gets an icon. */
  alert?: boolean;
}

export interface MetricTilesProps {
  tiles: MetricTile[];
}

/** Single numbers side by side (design-system.md, MetricTiles). */
export function MetricTiles({ tiles }: MetricTilesProps) {
  return (
    <dl className="grid gap-4 md:grid-cols-3">
      {tiles.map(({ label, value, note, alert = false }) => (
        <div
          key={label}
          className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-4 shadow-sm"
        >
          <dt className="text-label text-ink-muted">{label}</dt>
          <dd
            className={cn(
              'nv-num flex items-center gap-2 break-words text-h1',
              alert ? 'text-danger' : 'text-ink',
            )}
          >
            {alert ? <Icon icon={TriangleAlert} label="Needs a look" /> : null}
            {value}
          </dd>
          {note ? <dd className="text-body-sm text-ink-muted">{note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
