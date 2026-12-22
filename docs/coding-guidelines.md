# Nivida Frontend — Coding Guidelines

These rules keep the web app consistent, whoever writes it. They follow `frontend-lld.md` and `design-system.md`. If a rule gets in the way, raise it in the PR instead of quietly breaking it.

## 1. TypeScript and React

- `strict: true`. No `any`; use `unknown` and narrow it. Types for API data come only from `lib/api-types.ts`.
- Function components only. Named exports, no default exports (except where Next.js needs them: `page.tsx`, `layout.tsx`).
- Server components for static pages (landing). Interactive pages are client components (`'use client'`) that use hooks.
- Keep components small. If a component is over about 150 lines or does two jobs, split it.
- No `useEffect` to fetch data. Data comes from TanStack Query hooks.

## 2. Naming and files

| What | Style | Example |
| --- | --- | --- |
| Component files and names | PascalCase, one component per folder | `components/molecules/FeedbackButtons/FeedbackButtons.tsx` |
| Hooks | `use` + camelCase | `useRecommendations.ts`, `useGiveFeedback.ts` |
| Services | `<name>.service.ts`, object named `<name>Service` | `feedback.service.ts` → `feedbackService` |
| Schemas and types | `schemas.ts`, `types.ts` in the feature folder | `features/onboarding/schemas.ts` |
| Tests | next to the file, `.test.tsx` | `TenderCard.test.tsx` |
| CSS classes | Tailwind classes from tokens; `nv-` prefix for the few custom classes | `nv-card__title` |

A component folder holds `Component.tsx`, `Component.test.tsx` and an `index.ts` that exports it.

## 3. Atomic design

| Level | What it is | May use | May not |
| --- | --- | --- | --- |
| Atom | Smallest UI piece: Button, Input, Badge, Icon, Spinner | Tokens only | Other components, hooks with data |
| Molecule | Everything between an atom and a page. Small: FormField, FeedbackButtons, DaysLeft. Large: TenderCard, Header, FilterBar, DocumentsList, OnboardingWizard steps | Atoms, smaller molecules | Feature hooks, store, pages, fetch |
| Page (the only organism) | Route file in app/ (page.tsx, and a route layout.tsx such as (user)/layout.tsx). Calls feature hooks, reads route params, passes data and callbacks to molecules, places them in a layout | Molecules, atoms, feature hooks, store | Fetch calls, styling beyond layout (grid, flex, gap) |

- Only pages are organisms. There is no components/organisms folder.
- Atoms and molecules only take props. Only the page calls feature hooks and passes data and callbacks down.
- A large molecule may use smaller molecules, but two molecules never import each other.
- Never restyle an atom inside a feature. Add a variant to the atom (`variant="danger"`) and use it everywhere.
- Every atom and molecule has all its states: default, hover, focus, disabled, loading, error, as in the design system.

## 4. Design tokens and styling

- Use only Tailwind classes generated from `styles/tokens.css`: `bg-primary-600`, `text-ink`, `p-4`, `rounded-md`, `shadow-sm`.
- No raw hex colours, no arbitrary values like `w-[137px]`, no inline `style`.
- Primary blue `#2f80ad` (primary-500) is for brand and focus; buttons and links use primary-600 for contrast. Green, amber and red are for status only.
- Mobile-first: style for 360 px wide first, then add `md:` and `lg:` changes.

## 5. Data: hooks, services and the API client

```
component -> hook -> TanStack Query cache -> service -> api-client -> backend
```

- **Service**: one function per backend endpoint, typed with `api-types.ts`, calls `api()` from `lib/api-client.ts`. No React, no caching.
- **Hook**: wraps a service with `useQuery`, `useInfiniteQuery` or `useMutation`. Query keys come from a small `keys.ts` in the feature, for example `['recommendations', filters]`.
- **Mutations**: update the cache optimistically when the LLD says so (feedback, save), keep a snapshot, roll back on error, and invalidate the affected queries in `onSettled`.
- **API client**: the only place with `fetch`. Base URL from `NEXT_PUBLIC_API_URL`, `credentials: 'include'`, 15 s timeout, error body turned into `ApiError(status, code, message, details)`. A 401 redirects to `/login`.
- Query defaults live in `lib/query-client.ts`: staleTime 60 s, retry twice for network and 5xx errors, never for 4xx.

## 6. Forms

- React Hook Form with a Zod schema from the feature's `schemas.ts`. The schema mirrors the backend rules in the backend `api-contracts.md`.
- Show field errors under the field. Map a backend 422 `details[]` onto the matching fields with `splitApiError()` from `lib/form-errors.ts`; it also puts chosen error codes (OTP_INVALID) under a field and returns every other message for the form.
- Disable the submit button while submitting and show a spinner in it.

## 7. Errors, loading and empty states

| Situation | What to show |
| --- | --- |
| Loading | Skeletons in the shape of the content, never a blank page |
| Empty | Why it is empty and what the user can do next |
| API error | Toast with the backend message and a Retry button |
| Page crash | Error boundary for that page with a Reload button |
| 401 | Redirect to /login, then back to the same page |

## 8. Accessibility

- Semantic HTML first (`button`, `nav`, `main`, `label`). No clickable `div`s.
- Every input has a label; every icon-only button has an `aria-label`.
- Visible focus ring on everything focusable; full keyboard use of cards, chips and dialogs.
- Text contrast AA. Respect `prefers-reduced-motion`.

## 9. Formatting values

Use the helpers in `lib/format.ts` only: money in INR with lakh and crore, dates in IST, "days left" for closing dates. Never format these inline.

## 10. Tests

| Level | Tools | What |
| --- | --- | --- |
| Unit | Vitest, React Testing Library, MSW | `lib/format`, schemas, services (URL and body), hooks, every atom and molecule in every state (large molecules such as TenderCard with plain props), pages with MSW |
| Integration | Vitest + RTL + MSW | Whole pages with the API mocked: login, onboarding, dashboard, feedback, settings, admin source form |
| E2E | Playwright + axe | Main journeys on the real backend stack, mobile viewport too |

- Test what the user sees and does (`getByRole`, `userEvent`), not implementation details.
- MSW handlers in `tests/mocks/` return the exact shapes from the backend `api-contracts.md`, including error bodies.
- Every bug fix comes with a test that fails without the fix.
- Coverage at least 80% for `components/`, `features/` and `lib/`. A PR may not lower it.

## 11. Formatting and lint

- Prettier (2 spaces, single quotes, semicolons, 100 columns) and ESLint run in CI and on commit.
- ESLint import rules block imports that go up the atomic levels or reach into another feature's internals.

## 12. Git and pull requests

- Branch from `main`: `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`.
- Commit messages: `type(scope): what changed`, for example `feat(dashboard): infinite scroll for recommendations`. Types: feat, fix, docs, test, refactor, chore.
- One PR = one task. Add screenshots for UI changes (mobile and desktop).
- CI (lint, typecheck, tests, build) must be green, and one review is needed before merge.
- Never commit `.env` files or real user data.

## 13. Pull request checklist

- [ ] Data goes component → hook → service → api-client
- [ ] Only design tokens, no raw colours or arbitrary values
- [ ] Loading, empty and error states handled
- [ ] Keyboard and screen reader checked
- [ ] Tests added or updated, all passing
- [ ] Docs updated if the design changed
