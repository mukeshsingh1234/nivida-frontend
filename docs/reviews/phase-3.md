# Phase 3 (Processing + AI) - review pack

23 December 2026  |  PRs #10 (docs), #11 (molecules), tender page (branch `feat/tender-page`)  |  **In progress: the e2e criterion waits for the backend**  |  Checklist from [frontend-lld.md](../frontend-lld.md) section 8

## Exit criteria

| Criterion (frontend-lld.md, section 8) | Status |
| :---- | :---- |
| Component tests for all states (locked, amended) | Done: TenderDetail, DocumentsList and VersionTimeline tests, and `tests/integration/tender-detail.test.tsx` (5 tests), API mocked with MSW |
| e2e opens a processed tender | **Open.** `tests/e2e/tender-detail.spec.ts` is written but skipped: the backend has no processor and no GET /tenders/{id} yet. It runs once `E2E_TENDER_ID` is set |

## What was built

- **Molecules:** TenderDetail, DocumentsList, VersionTimeline
- **`features/tenders`:** service, types and `useTender`. Query key is `['tender', id]`
- **Page:** `/tenders/[id]` with loading, "Tender not found" and "Try again" states

## Test report

| Suite | Result |
| :---- | :---- |
| Vitest unit and integration | 48 files, 329 tests passed |
| Coverage of components/, features/ and lib/ | 99.5% statements, 97.0% branches, 99.3% functions, 99.7% lines (target 80%) |
| axe (WCAG 2.1 A and AA) on the page, not found, error and loading states, desktop and mobile | No violations (production build in Chromium, API mocked) |
| ESLint, Prettier, tsc, `next build` | Pass |
| Playwright e2e on the backend docker stack | Not run for this page (see above) |

## Screenshots

Taken from the production build with a mocked API.

| Screen | Desktop (1280 px) | Mobile (Pixel 7) |
| :---- | :---- | :---- |
| /tenders/[id] | ![](images/phase-3/tender-route-page-desktop.png) | ![](images/phase-3/tender-route-page-mobile.png) |
| Tender not found | ![](images/phase-3/tender-route-not-found-desktop.png) | ![](images/phase-3/tender-route-not-found-mobile.png) |
| Server error | ![](images/phase-3/tender-route-error-desktop.png) | ![](images/phase-3/tender-route-error-mobile.png) |

## Open issues

- **Backend API.** GET /tenders/{id} is only a contract so far. The changes asked of it (size_bytes, the protection values, nullable fields) are in PR #10, frontend-lld.md section 4.
- **"Back to dashboard" has no page yet.** /dashboard comes in Phase 4.
- **API types are still hand-written** until the backend publishes its OpenAPI file.
