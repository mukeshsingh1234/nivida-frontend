/** Query keys for the tenders feature (frontend-lld.md, section 6). */
export const tenderKeys = {
  detail: (id: number) => ['tender', id] as const,
};
