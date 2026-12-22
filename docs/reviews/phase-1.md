# Phase 1 (Foundation) - review pack

22 December 2026  |  Branches `feat/header` (PR #3) and `feat/login` (PR #4)  |  **Reviewed and approved**  |  Checklist from [frontend-lld.md](../frontend-lld.md) section 8

## Exit criteria

| Criterion (frontend-lld.md, section 8) | Status |
| :---- | :---- |
| Atom and molecule unit tests in all states | Done: 10 atoms, and the FormField, DaysLeft, ScoreBar, Header and LoginForm molecules |
| Login integration test | Done: `tests/integration/login.test.tsx` (11 tests, API mocked with MSW) |
| First e2e (login) | Done: `tests/e2e/login.spec.ts`, on Chromium and mobile (Pixel 7), with axe checks |
| CI green | Green on PR #3 and PR #4 (lint, format, typecheck, tests with coverage, build) |

## Test report

| Suite | Result |
| :---- | :---- |
| Vitest unit and integration (`npm run test:coverage`) | 30 files, 211 tests passed |
| Coverage of components/, features/ and lib/ | 99.3% statements, 96.3% branches, 98.8% functions, 99.6% lines (target 80%) |
| Playwright e2e on the backend docker stack (`npm run test:e2e`) | 4 passed: sign-in with the OTP from Mailpit, and a wrong code, each on desktop and mobile |
| axe (WCAG 2.1 A and AA) on /login, both steps | No violations |
| ESLint, Prettier, tsc, `next build` | Pass |

## Screenshots

Taken from the dev server with the backend docker stack running.

| Screen | Desktop (1280 px) | Mobile (Pixel 7) |
| :---- | :---- | :---- |
| /login, email step | ![](images/login-email-desktop.png) | ![](images/login-email-mobile.png) |
| /login, invalid email | ![](images/login-email-error-desktop.png) | ![](images/login-email-error-mobile.png) |
| /login, wrong code | ![](images/login-code-error-desktop.png) | ![](images/login-code-error-mobile.png) |
| Header (user, admin) | ![](images/header-desktop.png) | ![](images/header-mobile.png) |
| Header, mobile menu open | | ![](images/header-menu-open-mobile.png) |

## Live demo

1. Backend: `docker compose up -d postgres mailpit`, `npm run migrate`, `npm run dev` in nivida-backend.
2. Frontend: `NEXT_PUBLIC_API_URL=http://localhost:4000 npm run dev`.
3. Open http://localhost:3000/dashboard: it redirects to /login?next=%2Fdashboard.
4. Enter an email and read the code at http://localhost:8025 (Mailpit). A first sign-in opens /onboarding.
5. All atoms and molecules in every state: http://localhost:3000/dev/components.

## Open issues

- **API types are hand-written for now.** `lib/api-types.ts` is a placeholder until the backend publishes its OpenAPI file. The auth types live in `features/auth/types.ts`, taken from `api-contracts.md`.
- **No sign-out in the UI.** The design system's Header has no sign-out control yet. `authService.logout` exists. Needs a design-system change first.
- **Signed-in pages do not exist yet.** /onboarding, /dashboard, /saved and /settings come in later phases. Until then the Header links and the redirect after sign-in show the 404 page.
- **Admin pages have no layout yet.** `(admin)` gets its layout with the Header in Phase 2.

## Design changes written back

- `design-system.md`: Header (links, look, mobile menu), LoginForm, the `wordmark` type style, `size-header-height` and `size-header-border`, the Input `ref`.
- `frontend-lld.md`: folder tree, route layouts at the page level, interim API types, /login behaviour, middleware decision, Mailpit in e2e.
- `coding-guidelines.md`: route layouts, `splitApiError()` for forms.
