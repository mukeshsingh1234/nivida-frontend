# nivida-frontend

Web app for **Nivida**, a tender alert platform: users describe their business, see government tenders ranked for them, open and save tenders, and give feedback that improves their recommendations. Admins manage the portal sources.

Built with Next.js 15, React 19, TypeScript, Tailwind CSS and TanStack Query. It talks to the separate `nivida-backend` repo through its REST API.

## Documents

- [Project status](docs/project-status.md): the pages, what was checked and what is left
- [High Level Design](docs/architecture.md): root document, the whole system
- [Frontend Low Level Design](docs/frontend-lld.md): how this repo is built
- [Design System](docs/design-system.md): tokens and components
- [Coding Guidelines](docs/coding-guidelines.md)
- [CLAUDE.md](CLAUDE.md): short guide for Claude Code

## Getting started

Needs Node 24 (see `.nvmrc`) and the `nivida-backend` API running locally on port 4000.

```
cp .env.example .env.local
npm install
npm run dev                # http://localhost:3000
```

## Scripts

| Script                            | What it does                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`                     | Next.js dev server; backend URL from `NEXT_PUBLIC_API_URL`                            |
| `npm run build`                   | Production build                                                                      |
| `npm run lint`                    | ESLint, including the atomic-design import rules                                      |
| `npm run format` / `format:check` | Prettier (2 spaces, single quotes, semicolons, 100 columns)                           |
| `npm run typecheck`               | `tsc --noEmit` in strict mode                                                         |
| `npm test`                        | Vitest unit and integration tests, API mocked with MSW                                |
| `npm run test:coverage`           | Tests with coverage (80% minimum for components, features and lib)                    |
| `npm run test:e2e`                | Playwright with axe against the backend docker stack (`npx playwright install` first) |
| `npm run gen:api`                 | Regenerates `src/lib/api-types.ts` from `OPENAPI_URL`                                 |

## Environment variables

See `.env.example`.

| Variable              | Used by                                                                           |
| --------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | API client: backend origin; `/api/v1` is added                                    |
| `OPENAPI_URL`         | `npm run gen:api`                                                                 |
| `PLAYWRIGHT_BASE_URL` | Playwright: an already running web app; if unset, Playwright starts `npm run dev` |

## Status

All pages of the first release are built and work with the real backend in browser tests. The app is not deployed yet. [Project status](docs/project-status.md) lists the pages, what was checked and what is left.
