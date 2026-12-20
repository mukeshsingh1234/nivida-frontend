import { cn } from '@/lib/cn';

export type SkeletonShape = 'line' | 'heading' | 'block';
export type SkeletonWidth = 'full' | '2/3' | '1/2' | '1/3';

export interface SkeletonProps {
  /** line: one line of body text; heading: a title; block: fills its parent (for example a card). */
  shape?: SkeletonShape;
  width?: SkeletonWidth;
}

const SHAPE: Record<SkeletonShape, string> = {
  line: 'h-4',
  heading: 'h-6',
  block: 'h-full min-h-10',
};

const WIDTH: Record<SkeletonWidth, string> = {
  full: 'w-full',
  '2/3': 'w-2/3',
  '1/2': 'w-1/2',
  '1/3': 'w-1/3',
};

/** Grey placeholder in the shape of loading content. The list that shows it sets aria-busy. */
export function Skeleton({ shape = 'line', width = 'full' }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      data-testid="skeleton"
      className={cn(
        'block animate-pulse rounded-md bg-border motion-reduce:animate-none',
        SHAPE[shape],
        WIDTH[width],
      )}
    />
  );
}
