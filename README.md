# nivida-frontend

Web app for **Nivida**, a tender alert platform: users describe their business, see government tenders ranked for them, open and save tenders, and give feedback that improves their recommendations. Admins manage the portal sources.

Built with Next.js 15, React 19, TypeScript, Tailwind CSS and TanStack Query. It talks to the separate [nivida-backend](https://github.com/mukeshsingh1234/nivida-backend) repo through its REST API.

## About Nivida

*Nivida* (निविदा) is the Hindi word for tender. Government tenders in India are spread over many portals and long PDFs, often in Hindi, and a small contractor or supplier cannot check them all. Nivida collects them, reads them with AI and shows each business only the ones that fit, with the reason why. The backend does the collecting, reading and matching; this app is where people see the result and tell Nivida what is useful.

## What a user does

```mermaid
flowchart LR
    L["Sign in<br/>email + 6-digit code"] --> O["Onboarding<br/>describe the business,<br/>states, value, types,<br/>alert email"]
    O --> D["Dashboard<br/>ranked tenders<br/>with reasons"]
    D --> T["Tender page<br/>summary, dates, EMD,<br/>eligibility, documents,<br/>worth knowing, changes"]
    D -->|"Relevant / Not relevant"| F["Feedback<br/>improves the next ranking"]
    T --> S["Save<br/>closing soonest first"]
    E["Alert email"] --> T
    E -->|"one tap, no sign-in"| F
    E -->|"one click"| U["Unsubscribe"]
```

1. **Sign in** with an email code; there are no passwords.
2. **Describe the business** in a short paragraph in their own words ("We are a Class A civil contractor in Dehradun doing road and building work up to 5 crore"), then pick states, a value range and types of work, and add an alert email.
3. **See the dashboard:** tenders ranked for them, each with a score, the reason it fits, days left, and badges for new, amended or locked documents.
4. **Open a tender:** AI summary, amounts in lakh and crore, dates in IST, eligibility, documents (locked ones link to the portal), points worth knowing and the history of changes.
5. **Save** tenders and **give feedback**. "Not relevant" asks for a reason (wrong work, wrong place, value, not eligible), which helps the next ranking.
6. **From an email,** a tap on Relevant / Not relevant or Unsubscribe works without signing in.

Admins also see the portal sources with their runs, failed jobs with replay, and summary numbers.

## Pages

| Page | What it does |
| :---- | :---- |
| `/` | Landing page with an example match |
| `/login` | Email, then the 6-digit code |
| `/onboarding` | Business description, filters, alert channel |
| `/dashboard` | Ranked tenders, filters, save, feedback |
| `/tenders/[id]` | Full tender page |
| `/saved` | Saved tenders |
| `/settings`, `/settings/profile` | Alert channels on / off, business profile, name and phone, reset of learned preferences |
| `/f/[token]`, `/u/[token]` | Feedback and unsubscribe from an email, without signing in |
| `/admin/sources`, `/admin/sources/[id]/runs`, `/admin/dlq`, `/admin/metrics` | Admin pages |

## How it is built

**Atomic design with one organism.** Atoms (Button, Input, Badge, Icon) are the smallest pieces and are shared by the whole app. Everything bigger is a molecule, from FormField and DaysLeft up to TenderCard, Header and FilterBar. The page is the only organism: it calls the data hooks and passes data and callbacks down. Atoms and molecules only take props, so each can be tested alone. ESLint checks these import rules.

**One way for data.**

```mermaid
flowchart LR
    PG["Page"] --> H["Hook<br/>useRecommendations"] --> Q["TanStack Query<br/>cache"] --> SV["Service<br/>one function per endpoint"] --> AC["lib/api-client.ts<br/>cookie, timeout, ApiError"] --> BE["Backend /api/v1"]
```

Only the API client touches the network. Server data stays in the TanStack Query cache; feedback and save update the screen at once and roll back if the request fails.

**Design system.** Colours, type, spacing and shadows are tokens in `src/styles/tokens.css`, used through Tailwind classes. The brand colour is blue (#2f80ad); green, amber and red are only for status. Every interactive element works with the keyboard, has a label and a visible focus ring, and contrast meets WCAG AA.

## Folder layout

```
src/
  app/              routes: (public), (user), (admin); each page.tsx is the organism
  components/
    atoms/          Button, Input, Textarea, Select, Checkbox, Badge, Icon, Spinner, Link, Skeleton
    molecules/      FormField, DaysLeft, ScoreBar, FeedbackButtons, ReasonChips, TenderCard,
                    TenderDetail, DocumentsList, VersionTimeline, FilterBar, Header, SourceForm ...
  features/         auth, onboarding, recommendations, tenders, feedback, email-links, admin
                    (hooks, services, schemas, types; logic only)
  lib/              api-client, api-types (generated), query-client, format (INR, IST, days left)
  styles/tokens.css design tokens
  middleware.ts     sends signed-out users to /login and non-admins away from /admin
tests/              e2e/ (Playwright + axe), integration/, mocks/ (MSW)
docs/               design documents
```

## Testing

* **Unit and integration (Vitest, React Testing Library, MSW):** every atom and molecule in all its states, hooks, services, format helpers, and pages against a mocked API.
* **End to end (Playwright with axe):** real browser against the running backend: sign in with the code from Mailpit, onboarding, dashboard, tender page, feedback, admin pages, and an axe accessibility check on every page they visit.
* CI runs lint, typecheck, tests and the production build on every pull request.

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

## Roadmap

* Deployment with the backend (domain, HTTPS)
* WhatsApp as an alert channel in Settings, once the backend sends WhatsApp alerts
* Alerts for changed tenders and a daily digest setting
* Lighthouse 90+ and a full accessibility review before go-live

## How we work

* Design first: a change goes into `docs/` before the code, and every pull request updates the docs it touches.
* One task, one branch, one pull request, with tests in the same pull request.
* The rules for code are in [Coding Guidelines](docs/coding-guidelines.md) and [CLAUDE.md](CLAUDE.md).
