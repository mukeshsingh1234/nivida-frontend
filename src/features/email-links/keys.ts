/** Query keys of the email links (frontend-lld.md, section 6). */
export const emailLinksKeys = {
  unsubscribe: (token: string) => ['unsubscribe', token] as const,
};
