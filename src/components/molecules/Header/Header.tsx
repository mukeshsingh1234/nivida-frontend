'use client';

import { LogOut, Menu, X } from 'lucide-react';
import NextLink from 'next/link';
import { useEffect, useId, useState } from 'react';

import { Button } from '@/components/atoms/Button';
import { cn } from '@/lib/cn';

export interface HeaderLink {
  href: string;
  label: string;
  /** The link is current for this path and every path under it. */
  section: string;
}

export interface HeaderProps {
  /** The current route, for example "/tenders/42". Sets aria-current="page" on its link. */
  currentPath: string;
  /**
   * The user's name for the initials. New users have no name yet: pass their email instead.
   * Leave it out while the session is loading; the initials then stay empty.
   */
  userName?: string;
  /** Admin users see one more link, Admin. */
  isAdmin?: boolean;
  onSignOut: () => void;
  /** Sign out was tapped and is running. */
  signingOut?: boolean;
}

/** Pages of the signed-in app (frontend-lld.md, section 4). */
const USER_LINKS: HeaderLink[] = [
  { href: '/dashboard', label: 'Dashboard', section: '/dashboard' },
  { href: '/saved', label: 'Saved', section: '/saved' },
  { href: '/settings', label: 'Settings', section: '/settings' },
];

const ADMIN_LINK: HeaderLink = { href: '/admin/sources', label: 'Admin', section: '/admin' };

export function headerLinks(isAdmin: boolean): HeaderLink[] {
  return isAdmin ? [...USER_LINKS, ADMIN_LINK] : USER_LINKS;
}

function isCurrent(link: HeaderLink, path: string): boolean {
  return path === link.section || path.startsWith(`${link.section}/`);
}

/** "Rakesh Sharma" -> "RS", "owner@sharmabuilders.in" -> "O". At most two letters. */
export function initialsOf(name: string): string {
  const words = name.split('@')[0]!.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

const LINK = 'rounded-md px-3 py-2 text-label transition-colors duration-fast';
const LINK_CURRENT = 'bg-primary-50 text-primary-600';
const LINK_OTHER = 'text-ink-muted hover:bg-surface-muted hover:text-ink';

/**
 * Top bar of the signed-in app (design-system.md, Header): the wordmark, navigation,
 * the user's initials and Sign out. On mobile the links and Sign out move into a menu button. Props only.
 */
export function Header({
  currentPath,
  userName,
  isAdmin = false,
  onSignOut,
  signingOut = false,
}: HeaderProps) {
  // The menu remembers the page it was opened on, so going to a new page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === currentPath;
  const setMenuOpen = (open: boolean) => setOpenOn(open ? currentPath : null);
  const menuId = useId();
  const links = headerLinks(isAdmin);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const renderLinks = (layout: string) => (
    <ul className={layout}>
      {links.map((link) => {
        const current = isCurrent(link, currentPath);
        return (
          <li key={link.href}>
            <NextLink
              href={link.href}
              aria-current={current ? 'page' : undefined}
              className={cn(LINK, 'block', current ? LINK_CURRENT : LINK_OTHER)}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NextLink>
          </li>
        );
      })}
    </ul>
  );

  const signOutButton = (
    <Button
      variant="ghost"
      size="sm"
      icon={LogOut}
      loading={signingOut}
      loadingLabel="Signing out…"
      onClick={onSignOut}
    >
      Sign out
    </Button>
  );

  return (
    // z-10: the open mobile menu stays above the page content that follows the header.
    <header className="relative z-10 border-b-header border-primary-500 bg-surface">
      <div className="flex h-header items-center gap-4 px-6 md:px-8">
        <NextLink href="/dashboard" className="rounded-sm text-wordmark text-primary-500">
          Nivida
        </NextLink>

        <nav aria-label="Main" className="hidden flex-1 md:block">
          {renderLinks('flex items-center gap-1')}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {userName && (
            <>
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-label text-primary-600"
                aria-hidden="true"
              >
                {initialsOf(userName)}
              </span>
              <span className="sr-only">Signed in as {userName}</span>
            </>
          )}
          <div className="hidden md:block">{signOutButton}</div>
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              icon={menuOpen ? X : Menu}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? 'Close menu' : 'Menu'}
            </Button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav
          id={menuId}
          aria-label="Main"
          className="absolute inset-x-0 top-full border-b border-border bg-surface px-6 py-2 shadow-md md:hidden"
        >
          {renderLinks('flex flex-col gap-1')}
          <div className="mt-2 border-t border-border pt-2">{signOutButton}</div>
        </nav>
      )}
    </header>
  );
}
