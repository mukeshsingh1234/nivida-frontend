# Phase 2 (Collection) - review pack

22 December 2026  |  PRs #6 (docs), #7 (molecules), #8 (admin pages)  |  **Reviewed and approved; Phase 3 starts**  |  Checklist from [frontend-lld.md](../frontend-lld.md) section 8

## Exit criteria

| Criterion (frontend-lld.md, section 8) | Status |
| :---- | :---- |
| Admin pages integration tests | Done: `tests/integration/admin-sources.test.tsx` (11 tests), `admin-runs.test.tsx` (6), `admin-layout.test.tsx` (1), API mocked with MSW |
| e2e: admin adds a source | Done: `tests/e2e/admin-sources.spec.ts`, on Chromium and mobile (Pixel 7), with axe checks: add, duplicate name refused, pause, runs page; a normal user on /admin goes to /dashboard |
| CI green | See the PRs |

## What was built

- **Molecules:**
  - small: StatusBadge, EmptyState, Toast
  - large: SourcesTable, SourceForm, RunsTable
- **Atoms:** a `mono` variant on Input and Textarea; Select and Textarea take a `ref`
- **`features/admin`:** service, hooks and Zod schema. Query keys are `['admin','sources']` and `['admin','runs', id]`
- **Pages:** `(admin)/layout.tsx`, `/admin/sources` (list, add, pause and resume) and `/admin/sources/[id]/runs` (Load more, 20 at a time)

## Test report

| Suite | Result |
| :---- | :---- |
| Vitest unit and integration (`npm run test:coverage`) | 42 files, 298 tests passed |
| Coverage of components/, features/ and lib/ | 99.5% statements, 96.9% branches, 99.2% functions, 99.7% lines (target 80%) |
| Playwright e2e on the backend docker stack (`npm run test:e2e`) | 8 passed: login (2) and admin (2), each on desktop and mobile |
| axe (WCAG 2.1 A and AA) on the admin form, list and runs page | No violations |
| ESLint, Prettier, tsc, `next build` | Pass |

## Screenshots

Taken from the dev server with the backend docker stack running. The sources in the list were added by the e2e test.

| Screen | Desktop (1280 px) | Mobile (Pixel 7) |
| :---- | :---- | :---- |
| /admin/sources | ![](images/phase-2/admin-sources-desktop.png) | ![](images/phase-2/admin-sources-mobile.png) |
| Add a source, empty form sent | ![](images/phase-2/admin-source-form-errors-desktop.png) | ![](images/phase-2/admin-source-form-errors-mobile.png) |
| Runs of a source that has not run | ![](images/phase-2/admin-runs-desktop.png) | ![](images/phase-2/admin-runs-mobile.png) |
| SourcesTable with runs (preview) | ![](images/phase-2/sources-table-desktop.png) | ![](images/phase-2/sources-table-mobile.png) |
| RunsTable with runs (preview) | ![](images/phase-2/runs-table-desktop.png) | ![](images/phase-2/runs-table-mobile.png) |
| Toast (preview) | ![](images/phase-2/toast-desktop.png) | ![](images/phase-2/toast-mobile.png) |

## Live demo

1. Backend: in nivida-backend, `docker compose up -d postgres mailpit`, `npm run migrate`, `npm run dev`. The collector API is on the backend branches after `feat/collector-sources`.
2. Frontend: `NEXT_PUBLIC_API_URL=http://localhost:4000 npm run dev`.
3. Sign in at http://localhost:3000/login (the code is in Mailpit at http://localhost:8025).
4. Make yourself an admin: `docker compose exec postgres psql -U nivida -d nivida -c "UPDATE users SET role = 'admin' WHERE email = '<you>'"`. Then sign in again, because the role is in the session token.
5. Open http://localhost:3000/admin/sources.

## Open issues

- **No edit for sources.** `PATCH /admin/sources/{id}` only changes status. Editing needs a backend endpoint first (frontend-lld.md, section 4).
- **The backend collector API is not on backend `main` yet.** The e2e test ran against the backend branch `feat/collector-website-plugin`.
- **OTP rate limit in e2e.** The backend allows 20 OTP requests per IP per hour (kept in memory). One e2e run uses about 10, so a second run within the hour needs a backend restart.
- **Admins are made with SQL.** The backend has no admin seed or invite yet.
- **API types are still hand-written.** `features/admin/types.ts`, like `features/auth/types.ts`, waits for the backend OpenAPI file.

## Design changes written back

- `design-system.md` (#6, #7): StatusBadge, EmptyState, Toast, SourcesTable, SourceForm, RunsTable, the `size-content` and `size-content-wide` tokens, and the mono variant.
- `frontend-lld.md` (#6, #8): /admin pages without edit, the component table, query keys, the Phase 2 e2e setup, and the folder tree.
- `CLAUDE.md`: current phase is Phase 2, and `BACKEND_DIR` for `test:e2e`.
