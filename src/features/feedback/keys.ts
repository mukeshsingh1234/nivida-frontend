/** Query keys (frontend-lld.md, section 6). */
export const feedbackKeys = {
  /** The answers given since the app was opened. */
  answers: ['feedback'] as const,
  /** The lists an answer changes. Features do not import each other, so the key is repeated here. */
  affected: ['recommendations'] as const,
  /** One tender page, or all of them. */
  tender: (id?: number) => (id === undefined ? ['tender'] : ['tender', id]),
};
