import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Header, headerLinks, initialsOf } from './Header';

function renderHeader(props: Partial<Parameters<typeof Header>[0]> = {}) {
  return render(
    <Header currentPath="/dashboard" userName="Rakesh Sharma" onSignOut={vi.fn()} {...props} />,
  );
}

/** The desktop nav is always rendered; CSS hides it under md. */
function desktopNav() {
  return screen.getAllByRole('navigation', { name: 'Main' })[0]!;
}

describe('Header', () => {
  it('shows the wordmark in the brand blue, linking to the dashboard', () => {
    renderHeader();
    const wordmark = screen.getByRole('link', { name: 'Nivida' });
    expect(wordmark).toHaveAttribute('href', '/dashboard');
    expect(wordmark).toHaveClass('text-wordmark', 'text-primary-500');
  });

  it('is a banner with the 60px height and 3px primary-500 bottom border', () => {
    renderHeader();
    const banner = screen.getByRole('banner');
    expect(banner).toHaveClass('border-b-header', 'border-primary-500', 'bg-surface');
    // The open mobile menu must stay above the page content that follows.
    expect(banner).toHaveClass('relative', 'z-10');
    expect(banner.firstElementChild).toHaveClass('h-header');
  });

  it('marks the current page with aria-current and the selected colours', () => {
    renderHeader({ currentPath: '/settings' });
    const nav = desktopNav();
    const settings = within(nav).getByRole('link', { name: 'Settings' });
    expect(settings).toHaveAttribute('aria-current', 'page');
    expect(settings).toHaveClass('bg-primary-50', 'text-primary-600');
    const dashboard = within(nav).getByRole('link', { name: 'Dashboard' });
    expect(dashboard).not.toHaveAttribute('aria-current');
    expect(dashboard).toHaveClass('text-ink-muted');
  });

  it('keeps a link current on the pages under it', () => {
    renderHeader({ currentPath: '/settings/channels' });
    expect(within(desktopNav()).getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('marks no link on a page outside the navigation', () => {
    renderHeader({ currentPath: '/tenders/42' });
    expect(within(desktopNav()).queryByRole('link', { current: 'page' })).toBeNull();
  });

  it('shows the Admin link only to admins', () => {
    const { rerender } = renderHeader();
    expect(within(desktopNav()).queryByRole('link', { name: 'Admin' })).toBeNull();

    rerender(
      <Header currentPath="/admin/dlq" userName="Rakesh Sharma" isAdmin onSignOut={vi.fn()} />,
    );
    const admin = within(desktopNav()).getByRole('link', { name: 'Admin' });
    expect(admin).toHaveAttribute('href', '/admin/sources');
    expect(admin).toHaveAttribute('aria-current', 'page');
  });

  it('shows the initials and names the user for screen readers', () => {
    renderHeader();
    expect(screen.getByText('RS')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Signed in as Rakesh Sharma')).toHaveClass('sr-only');
  });

  it('shows no initials while the user is not known yet', () => {
    render(<Header currentPath="/dashboard" onSignOut={vi.fn()} />);
    expect(screen.queryByText(/Signed in as/)).toBeNull();
  });

  it('opens and closes the mobile menu with the menu button', async () => {
    const user = userEvent.setup();
    renderHeader();
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);

    await user.click(button);
    const closeButton = screen.getByRole('button', { name: 'Close menu' });
    expect(closeButton).toHaveAttribute('aria-expanded', 'true');
    const menu = document.getElementById(closeButton.getAttribute('aria-controls')!)!;
    expect(within(menu).getAllByRole('link')).toHaveLength(3);

    await user.click(closeButton);
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the mobile menu with Escape', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes the mobile menu when a link is chosen or the page changes', async () => {
    const user = userEvent.setup();
    const { rerender } = renderHeader();
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    const menu = screen.getAllByRole('navigation')[1]!;
    await user.click(within(menu).getByRole('link', { name: 'Settings' }));
    expect(screen.getAllByRole('navigation')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Menu' }));
    rerender(<Header currentPath="/settings" userName="Rakesh Sharma" onSignOut={vi.fn()} />);
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
  });

  it('reaches every link and the menu button with the keyboard', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Nivida' })).toHaveFocus();
    await user.tab();
    expect(within(desktopNav()).getByRole('link', { name: 'Dashboard' })).toHaveFocus();
    await user.tab();
    expect(within(desktopNav()).getByRole('link', { name: 'Saved' })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
  });

  it('signs out from the bar and from the mobile menu', async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    renderHeader({ onSignOut });
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    const menu = screen.getAllByRole('navigation')[1]!;
    await user.click(within(menu).getByRole('button', { name: 'Sign out' }));
    expect(onSignOut).toHaveBeenCalledTimes(2);
  });

  it('is busy while signing out', () => {
    renderHeader({ signingOut: true });
    expect(screen.getByRole('button', { name: /Signing out…/ })).toBeDisabled();
  });
});

describe('initialsOf', () => {
  it.each([
    ['Rakesh Sharma', 'RS'],
    ['Rakesh Kumar Sharma', 'RS'],
    ['rakesh', 'R'],
    ['owner@sharmabuilders.in', 'O'],
    ['  ', ''],
  ])('%s -> %s', (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});

describe('headerLinks', () => {
  it('lists Dashboard, Saved and Settings, plus Admin for admins', () => {
    expect(headerLinks(false).map((link) => link.label)).toEqual([
      'Dashboard',
      'Saved',
      'Settings',
    ]);
    expect(headerLinks(true).map((link) => link.label)).toEqual([
      'Dashboard',
      'Saved',
      'Settings',
      'Admin',
    ]);
  });
});
