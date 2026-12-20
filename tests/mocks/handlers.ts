import type { HttpHandler } from 'msw';

/**
 * Default MSW handlers shared by all unit and integration tests.
 * Feature handlers are added here as endpoints are built; tests override them with server.use().
 */
export const handlers: HttpHandler[] = [];
