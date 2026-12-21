/** Thin wrappers around window.location, so the API client can be tested without a real browser. */

export function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/** Current path and query string, for example "/tenders/42?tab=documents". */
export function currentPath(): string {
  return `${window.location.pathname}${window.location.search}`;
}

export function currentPathname(): string {
  return window.location.pathname;
}

export function navigateTo(url: string): void {
  window.location.assign(url);
}
