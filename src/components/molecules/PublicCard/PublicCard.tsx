import { useId, type ReactNode } from 'react';

export interface PublicCardProps {
  title: string;
  children: ReactNode;
}

/** The card of a page that works without login, opened from an alert (design-system.md). */
export function PublicCard({ title, children }: PublicCardProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full max-w-sm flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-sm md:p-5"
    >
      <div className="flex flex-col gap-2">
        <p className="text-wordmark text-primary-500">Nivida</p>
        <h1 id={titleId} className="text-h1 text-ink">
          {title}
        </h1>
      </div>
      {children}
    </section>
  );
}
