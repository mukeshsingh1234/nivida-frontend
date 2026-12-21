import NextLink from 'next/link';
import type { ReactNode } from 'react';

export interface LinkProps {
  href: string;
  /** Names where it goes: "Open on the portal", not "Click here". */
  children: ReactNode;
  /** A page on another site: opens in a new tab and says so to screen readers. */
  external?: boolean;
}

const LINK =
  'rounded-sm text-primary-600 underline underline-offset-2 transition-colors duration-fast hover:text-primary-700';

export function Link({ href, children, external = false }: LinkProps) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
        {children} <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <NextLink href={href} className={LINK}>
      {children}
    </NextLink>
  );
}
