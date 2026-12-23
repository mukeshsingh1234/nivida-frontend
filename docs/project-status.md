# Project Status

What the web app of Nivida does, what was checked and what is left. State of `main` on 23 December 2026. The whole project and the backend are described in [the backend's project status](https://github.com/mukeshsingh1234/nivida-backend/blob/main/docs/project-status.md).

## The project in short

Nivida shows a business the government tenders that fit it. The user describes the business once, gets a ranked list with reasons, saves tenders, says which ones are relevant, and gets an email when a new one appears.

## Pages

| Page | What it does |
| :---- | :---- |
| `/` | Landing page: what Nivida does, with an example |
| `/login` | Sign in with a 6-digit code sent by email |
| `/onboarding` | Three steps: describe the business, choose states, value and types, add an alert email |
| `/dashboard` | Recommended tenders with score and reasons, filters, save and feedback |
| `/tenders/[id]` | Summary, dates, amounts, eligibility, documents and changes of a tender |
| `/saved` | Saved tenders, the one that closes first on top |
| `/settings`, `/settings/profile` | Alert channels, reset of learned preferences, business profile, name and phone |
| `/f/[token]`, `/u/[token]` | Feedback and unsubscribe from an alert email, without signing in |
| `/admin/sources`, `/admin/sources/[id]/runs` | Portal sources and their runs |
| `/admin/dlq`, `/admin/metrics` | Failed jobs with replay, summary numbers |

## How it is built

- **Technology:** Next.js 15, React 19, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, zod.
- **Layers:** page, hook, service, API client. `src/components` has only UI, `src/features` only logic.
- **Design system:** colours, type and spacing come from `src/styles/tokens.css`; components are atoms and molecules.
- **Session:** an httpOnly cookie set by the backend. The middleware protects the signed-in and admin pages.

Details: [frontend-lld.md](frontend-lld.md) and [design-system.md](design-system.md).

## What was checked

| Check | Result |
| :---- | :---- |
| Lint, types, unit and integration tests, build | Pass in CI on `main` |
| Browser tests against the real backend | 20 pass |

The browser tests put their own tenders in the database. The app has not been used with tenders from a live portal.

## What is left

- **WhatsApp:** only email can be added as an alert channel, because the backend has no WhatsApp provider yet.
- **Changes of a tender:** the tender page can show them, but the backend does not record changes of open tenders yet.
- **API types:** the backend has no OpenAPI document yet, so `npm run gen:api` cannot be used and types are written by hand.
- **Deployment:** the app runs only on a developer machine.
- **Package warnings:** `npm audit` reports 1 high (postcss) and 1 moderate (next). The fix is a move to Next.js 16, which needs its own tested change.
- **Review:** the pages of the later phases still need the review that Phases 1 and 2 had ([reviews](reviews)).

A new database has no tenders, so the dashboard is empty until the backend has an active source and an AI key.
