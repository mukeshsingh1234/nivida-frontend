/** Mocked API base: vitest.config.ts sets NEXT_PUBLIC_API_URL for the tests. */
export const apiUrl = (path: string) => `${process.env.NEXT_PUBLIC_API_URL ?? ''}/api/v1${path}`;
