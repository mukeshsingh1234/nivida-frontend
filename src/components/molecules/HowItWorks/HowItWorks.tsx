export interface HowItWorksProps {
  steps: { title: string; text: string }[];
}

/** Numbered steps side by side, for the landing page (design-system.md, HowItWorks). */
export function HowItWorks({ steps }: HowItWorksProps) {
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {steps.map(({ title, text }, index) => (
        <li key={title} className="flex flex-col gap-2 border-t border-border-strong pt-4">
          <span className="nv-num text-h2 text-primary-600" aria-hidden="true">
            {index + 1}
          </span>
          <h3 className="text-h3 text-ink">{title}</h3>
          <p className="text-body text-ink-muted">{text}</p>
        </li>
      ))}
    </ol>
  );
}
