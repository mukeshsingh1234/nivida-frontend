# CLAUDE.md — nivida-frontend

Read this first in every session. It tells you what this repo is, where the design lives and the rules the code must follow. If something here and the docs disagree, the docs in `docs/` win; tell the developer and update this file.

## ⚠️ ALWAYS UPDATE THE DOCS WITH EVERY CHANGE

**THIS IS THE MOST IMPORTANT RULE IN THIS REPO.**

**WHENEVER YOU CHANGE ANYTHING — CODE, AN ENDPOINT, A FIELD, A TABLE, AN ERROR CODE, A METRIC, A DEPENDENCY, A FLOW OR A FOLDER — UPDATE THE MATCHING FILE IN `docs/` IN THE SAME PULL REQUEST.**

- **The docs must always describe the code as it is now.** A PR that changes behaviour without changing the docs is not finished.
- **If you are not sure which doc to change, search `docs/` for the name you changed and fix every place.**
- **Mermaid diagrams are docs too: update them when the flow changes.**
- **Say in the PR description which docs you updated.**

## What Nivida is

Nivida collects government tenders from portals, reads them with AI, matches each tender to the businesses it fits and alerts users on WhatsApp and email. In the web app a user signs in with an email OTP, describes their business, sees ranked tenders, opens a tender, saves it and gives feedback (Relevant / Not relevant). Admins manage the portal sources.

This repo is the **web app only**. The backend is a separate repo, `nivida-backend`. This app talks to it only through its REST API under `/api/v1`. The exact request, response and error messages of every endpoint are in `nivida-backend/docs/api-contracts.md`.

## Read before you write code

| Doc | Read it for |
| --- | --- |
| `docs/architecture.md` | Root document: the whole system at a high level. Backend module details are linked from it |
| `docs/frontend-lld.md` | How this repo is built: folders, layers, data flow, pages, components, testing, phases |
| `docs/frontend-lld.md` Section 3.1 | How a component gets data: hook, TanStack Query, service, API client, backend |
| `docs/design-system.md` | Colours, type, spacing, radius, shadows and every component with its rules |
| `docs/coding-guidelines.md` | How to write code in this repo |

Diagrams in the docs are Mermaid blocks inside the Markdown, so read them as text. The images in `docs/images/` are only visual references for the design system.

Do not invent pages, API fields or design values that are not in the docs. If one is needed, say so first.

## Stack

- Next.js 15 (App Router), React 19, TypeScript (strict)
- Tailwind CSS driven by the design tokens in `src/styles/tokens.css`
- TanStack Query for all server data
- React Hook Form + Zod for forms
- Zustand only for UI state (sidebar, filters); not installed yet, because no page has needed it
- lucide-react for icons (Lucide outline set, `docs/design-system.md`); components pass the icon to an atom (`Icon`, or the `icon` prop of `Button`), which sets size and label
- API types generated from the backend OpenAPI file with openapi-typescript
- Vitest, React Testing Library, MSW, Playwright, @axe-core/playwright; ESLint, Prettier; GitHub Actions

Ask before adding a new dependency.

## Architecture in two rules

**UI is atomic design.** `components/atoms` (Button, Input, Badge...) are common to the whole UI. `components/molecules` (FormField, FeedbackButtons, DaysLeft...) combine atoms. Everything bigger than an atom is a molecule too, from small ones (FormField, DaysLeft) to large ones (TenderCard, Header, FilterBar, DocumentsList); a molecule may use atoms and smaller molecules. **The only organism is the page** in `app/` (a route `layout.tsx` such as `(user)/layout.tsx` is at the same level): it calls the feature hooks, passes data and callbacks down as props, and places molecules in a layout. Atoms and molecules only take props. A level imports only from levels below it. There is no `components/organisms` folder.

**Data always flows the same way:**

```
component -> hook -> TanStack Query cache -> service -> lib/api-client.ts -> backend /api/v1
```

Logic lives in `features/<name>/` (hooks, services, schemas, types). UI lives in `components/`.

## Rules that must not be broken

1. Components never call `fetch` and never contain API URLs. They call hooks.
2. Hooks never call `fetch`. They call services. Services call only `api()` from `lib/api-client.ts`.
3. Only `lib/api-client.ts` talks to the network. It sends the cookie (`credentials: 'include'`), sets the timeout and turns error bodies into `ApiError`.
4. Server data lives only in TanStack Query, never copied into Zustand or `useState`. Query keys are listed in the LLD Section 6.
5. `lib/api-types.ts` is generated. Never edit it by hand; regenerate it.
6. Only design tokens: Tailwind classes like `bg-primary-600`, `text-ink`, `rounded-md`. No raw hex colours, no random pixel values, no inline styles.
7. Never restyle an atom inside a feature. A new look becomes a new variant of the atom first.
8. No tokens or session data in `localStorage`. The session is the HttpOnly cookie set by the backend.
9. Show backend error messages (`error.message`) as they are. 422 errors go under the matching form field.
10. Every interactive element works with the keyboard, has a label and a visible focus ring. Contrast is AA.

## Folder map

```
src/app/                 routes: (public), (user), (admin); each page.tsx is the organism (the only one)
src/components/          atoms/, molecules/   (UI only, props only)
src/features/<name>/     hooks/, services/, schemas.ts, types.ts, __tests__/   (logic only)
src/lib/                 api-client.ts, api-types.ts, query-client.ts, format.ts
src/styles/tokens.css    design tokens
src/store/ui-store.ts    Zustand
src/middleware.ts        redirects for signed-out users and non-admins
tests/e2e/, tests/mocks/ Playwright specs, MSW handlers
```

## Commands

These are the planned scripts. If one does not exist yet, create it in `package.json` when setting up the project.

```
npm install
npm run dev                # Next.js dev server (backend URL from NEXT_PUBLIC_API_URL)
npm run lint
npm run typecheck
npm test                   # Vitest unit + integration (API mocked with MSW)
npm run test:e2e           # Playwright against the backend docker stack (OTP from Mailpit at MAILPIT_URL;
                           # admin tests run SQL through docker compose in BACKEND_DIR, database BACKEND_DB;
                           # the tender test needs E2E_TENDER_ID, a processed tender)
npm run gen:api            # regenerate lib/api-types.ts from the backend OpenAPI file
```

Before saying a task is done: lint, typecheck and the relevant tests must pass.

## How to work in this repo

- Work phase by phase as in `frontend-lld.md` Section 8. **Status on 23 December 2026:** pages of all phases are built (login, onboarding, dashboard, tender page, saved, settings, feedback and unsubscribe links, admin pages) and connected to the backend; Phases 3 to 6 wait for the developer's and Pranav Sir's review. Details are in `docs/project-status.md`. Update this line when the status changes.
- Build atoms and molecules from `docs/design-system.md` before pages that use them.
- One task = one branch = one pull request, with tests in the same PR.
- **Update the docs in the same PR as the code (see the rule at the top).**
- If the design or API needs to change, stop and say so. Docs change first, then code.
