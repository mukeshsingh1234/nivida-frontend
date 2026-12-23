import NextLink from 'next/link';

import { cn } from '@/lib/cn';

export interface AdminNavProps {
  /** The current route. A link stays current on the pages under it. */
  currentPath: string;
}

const LINKS = [
  { href: '/admin/sources', label: 'Sources' },
  { href: '/admin/dlq', label: 'Failed jobs' },
  { href: '/admin/metrics', label: 'Metrics' },
];

/** The pages of the admin area, above their content (design-system.md, AdminNav). */
export function AdminNav({ currentPath }: AdminNavProps) {
  return (
    <nav aria-label="Admin">
      <ul className="flex flex-wrap gap-1 border-b border-border pb-2">
        {LINKS.map(({ href, label }) => {
          const current = currentPath === href || currentPath.startsWith(`${href}/`);
          return (
            <li key={href}>
              <NextLink
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'block rounded-md px-3 py-2 text-label transition-colors duration-fast',
                  current
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-ink-muted hover:bg-surface hover:text-ink',
                )}
              >
                {label}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
