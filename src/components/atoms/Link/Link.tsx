import NextLink from 'next/link';
import type { ReactNode } from 'react';

export interface LinkProps {
  href: string;
  /** Names where it goes: "Open on the portal", not "Click here". */
  children: ReactNode;
  /** A page on another site: opens in a new tab and says so to screen readers. */
  external?: boolean;
  /** button: a link to the next step that looks like a primary Button. */
  variant?: 'text' | 'button';
}

const LOOK = {
  text: 'rounded-sm text-primary-600 underline underline-offset-2 transition-colors duration-fast hover:text-primary-700',
  button:
    'inline-flex h-10 items-center rounded-md border border-primary-600 bg-primary-600 px-4 text-label text-on-primary transition-colors duration-fast hover:border-primary-700 hover:bg-primary-700',
};

export function Link({ href, children, external = false, variant = 'text' }: LinkProps) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={LOOK[variant]}>
        {children} <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={LOOK[variant]}>
      {children}
    </NextLink>
  );
}
