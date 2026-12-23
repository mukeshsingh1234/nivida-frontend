/** Query keys of the email links (frontend-lld.md, section 6). */
export const emailLinksKeys = {
  feedback: (token: string) => ['feedback_link', token] as const,
  unsubscribe: (token: string) => ['unsubscribe', token] as const,
};
