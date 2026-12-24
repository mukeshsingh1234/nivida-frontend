# Nivida - Frontend Low Level Design

Mukesh Singh  |  21 December 2026  |  Version 1.3  |  Based on [architecture.md](architecture.md) (High Level Design)

## 1. Scope

This document describes the Nivida web app: a separate repository that talks to the backend only through its REST API. It covers the stack, folder structure, the design system and the atomic component model (atoms, molecules, and the page as the only organism), layers, pages, main components, state and data flow, the feedback flow, error handling, testing strategy and the phase-wise plan. Backend details are in the Backend LLD.

| Item | Choice |
| :---- | :---- |
| Framework | Next.js 16 (App Router) \+ React 19 \+ TypeScript (strict) |
| Styling | Tailwind CSS with the Nivida design system tokens (primary colour \#2f80ad); components built with atomic design in components/atoms and components/molecules; pages are the organisms |
| Server state | TanStack Query (caching, retries, optimistic updates) |
| Forms | React Hook Form \+ Zod |
| UI state | Zustand (sidebar, filters) \- only state that is not server data |
| API types | Generated from the backend OpenAPI schema (openapi-typescript) |
| Repository | nivida-frontend, deployed as its own container (or Vercel) |
| Quality | ESLint, Prettier, tsc, Vitest, Playwright, GitHub Actions CI |

## 2. Folder Structure

Logic is feature-based: each feature folder holds its hooks, services, schemas, types and tests. UI is organised by atomic design in components/: atoms and molecules. Routes in app/ are pages, and a page is the only organism: it calls the feature hooks, passes data and callbacks to molecules as props, and places them in a layout.

```
nivida-frontend/
├── src/
│   ├── app/                              # routes; each page.tsx is the organism (the only one)
│   │   ├── (public)/
│   │   │   ├── page.tsx                  # landing page
│   │   │   ├── login/page.tsx            # email -> OTP
│   │   │   └── (links)/                  # opened from an alert email; layout.tsx: noindex, no referrer
│   │   │       ├── f/[token]/page.tsx    # one-tap feedback
│   │   │       └── u/[token]/page.tsx    # unsubscribe
│   │   ├── (user)/                       # signed-in area, guarded
│   │   │   ├── layout.tsx                # header, sidebar, session check (organism level, like a page)
│   │   │   ├── onboarding/page.tsx       # 3-step wizard
│   │   │   ├── dashboard/page.tsx        # recommended tenders
│   │   │   ├── tenders/[id]/page.tsx     # tender detail
│   │   │   ├── saved/page.tsx            # saved tenders, the one that closes first on top
│   │   │   └── settings/page.tsx         # alert channels, learned preferences
│   │   │       └── profile/page.tsx      # business paragraph, filters, name, phone
│   │   ├── (admin)/                      # layout.tsx: Header + session check, size-content-wide column
│   │   │   └── admin/                    # sources/, sources/[id]/runs/ (Phase 2); dlq/, metrics/
│   │   ├── SignedInHeader.tsx            # Header with session and Sign out, used by both layouts
│   │   ├── layout.tsx   error.tsx   not-found.tsx   icon.svg
│   ├── components/                       # UI only, built from the design system
│   │   ├── atoms/                        # Button, Input, Textarea, Select, Checkbox, Badge, Icon,
│   │   │                                 # Spinner, Link, Skeleton (common to the whole UI)
│   │   └── molecules/                    # small: FormField, SearchBox, StatusBadge, DaysLeft, ScoreBar,
│   │                                     # FeedbackButtons, ReasonChips, Pagination, Toast, EmptyState
│   │                                     # large: Header, LoginForm, Sidebar, TenderCard, TenderList, FilterBar,
│   │                                     # OnboardingWizard steps, TenderDetail, DocumentsList,
│   │                                     # VersionTimeline, ChannelList, SourceForm, SourcesTable,
│   │                                     # RunsTable; small: StatusBadge, EmptyState, Toast
│   │                                     # shared/table.ts: table classes shared by the admin tables
│   ├── features/                         # logic only, no UI
│   │   ├── auth/   onboarding/   recommendations/   tenders/
│   │   └── feedback/   admin/   email-links/
│   │       └── each feature: hooks/  services/  schemas.ts  types.ts  keys.ts  __tests__/
│   │           (auth also: next-path.ts for ?next=, route-guard.ts used by proxy.ts)
│   │           (admin: useSources, useCreateSource, useSetSourceStatus, useSourceRuns,
│   │            useFailedJobs, useReplayJobs, useMetrics)
│   │           (tenders: useTender, key ['tender', id])
│   │           (recommendations: useRecommendations, useSaveTender; filters.ts reads and writes the URL filters)
│   │           (onboarding: useBusinessProfile, useSaveBusinessProfile, useChannels, useAddChannel, useVerifyChannel,
│   │            useUpdateChannels, useRemoveChannel; /settings uses the channel hooks too)
│   ├── styles/tokens.css                 # design tokens: colours (#2f80ad), type, spacing
│   ├── lib/
│   │   ├── api-client.ts                 # fetch wrapper: base URL, cookies, error mapping
│   │   ├── api-types.ts                  # generated from OpenAPI - never edited by hand
│   │   ├── query-client.ts               # TanStack Query defaults
│   │   ├── form-errors.ts                # splits an ApiError into field errors and a form error
│   │   ├── format.ts                     # INR (lakh / crore), IST dates, days left
│   │   └── states.ts                     # states and union territories with their API codes
│   ├── store/ui-store.ts                 # Zustand
│   └── proxy.ts                     # redirects: no session -> /login, non-admin -> /dashboard
├── tests/
│   ├── e2e/                              # Playwright specs; helpers/auth.ts signs in with the OTP from
│   │                                     # Mailpit and makes a user admin with SQL (BACKEND_DIR)
│   ├── integration/                      # whole pages and route layouts with the API mocked by MSW
│   └── mocks/                            # MSW handlers and fixtures for unit/integration tests
├── public/
├── tailwind.config.ts                    # reads the design tokens
├── .env.example   next.config.ts   vitest.config.ts   playwright.config.ts
└── .github/workflows/ci.yml
```

## 3. Layers and Rules

```mermaid
flowchart LR
    subgraph UI["UI: atomic design"]
        direction TB
        PG["Page (the only organism)<br/>app/(user)/dashboard/page.tsx"]
        MO["Molecules (props only)<br/>large: TenderCard, Header, FilterBar<br/>small: FormField, FeedbackButtons, DaysLeft"]
        AT["Atoms (common to whole UI)<br/>Button, Input, Badge, Icon, Spinner"]
        DS["Nivida Design System<br/>tokens.css + tailwind.config.ts"]
        PG --> MO --> AT --> DS
    end
    subgraph DATA["Data: component to backend"]
        direction TB
        H["Hook<br/>useRecommendations, useGiveFeedback"]
        TQ["TanStack Query cache<br/>cached by query key"]
        SV["Service<br/>recommendationsService, feedbackService"]
        AC["API client<br/>lib/api-client.ts"]
        BE["Backend REST API /api/v1"]
        H --> TQ --> SV --> AC --> BE
    end
    PG -->|calls hooks| H
```

*Frontend layers: atomic UI (left) and data flow from page to API (right)*

| Layer | Responsibility | Example |
| :---- | :---- | :---- |
| Page (the only organism) | Route file. Reads URL params, calls the feature hooks, passes data and callbacks to molecules and places them in a layout. No fetch calls; only layout classes. | app/(user)/dashboard/page.tsx |
| Molecule / atom | UI from the design system. They only receive props (data and callbacks); they never call hooks for data. | TenderCard, FeedbackButtons, Button |
| Hook | Wraps TanStack Query: query keys, caching, mutations, optimistic updates, invalidation | useRecommendations(filters), useGiveFeedback() |
| Service | One function per API endpoint; typed request and response; no React | feedbackService.give({tender\_id, relevant, reason}) |
| API client | fetch with credentials: 'include', base URL, timeout, maps error JSON to ApiError | lib/api-client.ts |

* Atomic design: atoms (Button, Input, Badge, Icon) are common to the whole UI and are never rebuilt inside a feature; molecules are everything above an atom, from small ones (FormField, FeedbackButtons, StatusBadge) to large ones (TenderCard, Header, FilterBar) that use smaller molecules; the page is the only organism and the only place that calls feature hooks. A level imports only from levels below it, never above, and features never import each other's internals.

* Types for API data come only from lib/api-types.ts, generated from the backend OpenAPI schema. A feature's types.ts gives them short names (`Schemas['Tender']`) and holds the few types that are only used in the web app. After a change of the backend API, run `npm run gen:api` with the backend running; `npm run typecheck` then shows what has to change here.

* A route layout.tsx (for example (user)/layout.tsx) sits at the page level: it may call feature hooks (useSession for the Header) and passes props down like a page. Atoms and molecules still never call hooks for data.

* Server components are used for static pages (landing); interactive pages are client components using hooks.

### 3.1 How the frontend talks to the backend

Five pieces sit between what the user sees and the database. Each one has a single job, and each one only talks to the piece next to it. It also tells you where to look when something breaks: a wrong URL is in a service, a wrong error message in the API client, stale data in a query key or cache setting.

| Piece | Its job | What it never does | Where |
| :---- | :---- | :---- | :---- |
| Component | Calls a hook and renders what it gets: data, a skeleton while loading, or an error. | No fetch, no API URL, no cache logic. | components/ |
| Hook (TanStack Query) | Holds server data in a cache in the browser, keyed by a query key such as \['recommendations', filters\]. Decides when to fetch: first load, when the cached copy is stale, on window focus, every 5 minutes for the feed. Two components asking for the same key share one request. Mutations (useGiveFeedback) send a change, update the cache at once, and refresh the queries it affects. | Never calls fetch itself; it only calls a service. | features/\<name\>/hooks/, lib/query-client.ts |
| Service | One typed function per backend endpoint, for example recommendationsService.list(filters) and feedbackService.give(input). Builds the path, query string and body. Types come from api-types.ts, which is generated from the backend OpenAPI file. | No React, no caching, no error handling beyond passing ApiError up. | features/\<name\>/services/ |
| API client | The one fetch wrapper every service uses. Adds the base URL and /api/v1, sends the session cookie (credentials: 'include'), sets JSON headers and a 15 second timeout. Turns the backend error body into an ApiError with code, message, status and field details. A 401 anywhere sends the user to /login. | Knows no endpoints and no React. | lib/api-client.ts |
| Backend REST API | The Express server from the Backend LLD. JSON in and out under /api/v1, auth by the HttpOnly cookie. Every request, response and error code is listed in the backend [api-contracts.md](https://github.com/mukeshsingh1234/nivida-backend/blob/main/docs/api-contracts.md). | Knows nothing about pages or the cache. | nivida-backend |

So the chain is always: component \-\> hook \-\> TanStack Query cache \-\> service \-\> API client \-\> backend. Data comes back the same way and is kept in the cache under its query key, so going back to the dashboard shows the list at once while it quietly checks for new tenders.

```mermaid
sequenceDiagram
    participant DP as DashboardPage
    participant TL as TenderList
    participant H as useRecommendations
    participant TQ as TanStack Query
    participant SV as service + api-client
    participant BE as Backend REST API
    DP->>TL: render with filters from URL
    TL->>H: useRecommendations(filters)
    H->>TQ: useInfiniteQuery(key, fetchPage)
    alt key in cache and fresh
        TQ-->>H: cached data
    else not cached or stale
        TQ->>SV: recommendationsService.list()
        SV->>BE: GET /api/v1/recommendations?limit=20
        BE-->>SV: 200 { items, next_cursor }
        SV-->>TQ: typed data (api-types.ts)
        TQ->>TQ: store under ['recommendations', filters]
    end
    TQ-->>H: data, isLoading, error
    H-->>TL: tenders
    TL->>TL: render TenderCards / skeleton / error
    Note over TQ,SV: later: refetch on window focus or every 5 min
```

*Reading data. The dashboard asks for recommendations; the backend is called only when the cache cannot answer.*

**Reading.** TenderList calls useRecommendations(filters). TanStack Query looks up the key \['recommendations', filters\]. If a fresh copy is cached it returns it straight away and no request is made. If not, it calls recommendationsService.list(), which calls the API client, which sends GET /api/v1/recommendations?limit=20 with the cookie. The typed response is stored under the key and the component re-renders. The next page uses next\_cursor from the last response (infinite scroll).

```mermaid
sequenceDiagram
    participant FB as FeedbackButtons
    participant H as useGiveFeedback
    participant TQ as TanStack Query
    participant SV as service + api-client
    participant BE as Backend REST API
    FB->>H: user taps Not relevant
    H->>TQ: mutate({ tender_id, relevant, reason })
    TQ->>TQ: onMutate: show the answer under ['feedback'] at once
    TQ->>SV: feedbackService.give(input)
    SV->>BE: POST /api/v1/feedback (cookie sent)
    BE-->>SV: 201 Created or 4xx/5xx error JSON
    SV-->>TQ: data or throws ApiError(code, message)
    alt success
        TQ->>TQ: mark ['recommendations'] stale, no refetch now
    else error
        TQ->>TQ: go back to the last accepted answer
    end
    TQ-->>H: isSuccess / error
    H-->>FB: toast: thanks, or error.message + retry
```

*Changing data. Feedback is shown at once and rolled back only if the backend refuses it.*

**Writing.** When the user taps Not relevant, useGiveFeedback first stores the answer in the cache under \['feedback'\] so the screen updates immediately (an answer given since the app was opened wins over the one GET /recommendations and GET /tenders/{id} sent), then sends POST /api/v1/feedback through feedbackService and the API client. On 201 it marks \['recommendations'\] as stale but does not reload it at once: the backend leaves out tenders marked not relevant, and the card would vanish before the user picks a reason. The new ranking comes with the next refresh (window focus, 5 minutes or coming back to the page). On an error the API client throws an ApiError, the hook puts back the last answer the backend accepted, unless a newer answer is already shown, and the toast shows error.message from the backend with a retry button.

The three files, cut down to what matters:

```ts
// lib/api-client.ts
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`\${process.env.NEXT_PUBLIC_API_URL}/api/v1\${path}`, {
    ...init,
    credentials: 'include',                          // send the nv_session cookie
    headers: { 'Content-Type': 'application/json', ...init.headers },
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json();
  if (!res.ok) throw new ApiError(res.status, body.error);  // code, message, details
  return body as T;
}

// features/feedback/services/feedback.service.ts
export const feedbackService = {
  give: (input: FeedbackInput) =>
    api<FeedbackResult>('/feedback', { method: 'POST', body: JSON.stringify(input) }),
};

// features/feedback/hooks/useGiveFeedback.ts
export function useGiveFeedback({ onSuccess, onError }) {
  const qc = useQueryClient();
  // ['feedback'] keeps, per tender, the answer shown and the last one the backend accepted
  const { mutate } = useMutation({
    scope: { id: 'feedback' },                                // one request at a time, in order
    mutationFn: feedbackService.give,
    onMutate: (input) => show(qc, input),
    onSuccess: (_res, input) => {
      accept(qc, input);
      qc.invalidateQueries({ queryKey: ['recommendations'], refetchType: 'none' });
      onSuccess?.(input);
    },
    onError: (error, input) => {
      showLastAccepted(qc, input);                            // unless a newer answer is shown
      onError?.(error, input);
    },
  });
  return { answerFor, giveFeedback: mutate };
}
```

## 4. Pages

| Route | Who | What it shows / does | API used |
| :---- | :---- | :---- | :---- |
| / | Public | Landing page: what Nivida does, an example match, three steps, links to /login. Static server component; proxy.ts sends a signed-in user to /dashboard | None |
| /login | Public | Email, then 6-digit code (LoginForm). Field errors (Zod, a 422 or OTP\_INVALID) show under the field; rate limits and OTP\_LOCKED above the form as the backend wrote them. After sign-in a new user (is\_new) goes to /onboarding, everyone else to ?next= (a path inside the app only) or /dashboard | POST /auth/otp/request, /verify |
| Any other address | Everyone | not-found.tsx: "Page not found" in a PublicCard with a link to /, answered with 404 | None |
| A page that breaks | Everyone | error.tsx: "This page could not be shown" in a PublicCard with "Try again" and a link to /. The technical error is not shown. Failed requests are handled on the page itself | None |
| /onboarding | New user | Step 1 business paragraph with examples, step 2 filters (states, value range, types; saves the profile), step 3 channels with verification, which can be skipped. The live preview of matching tenders waits for a backend endpoint (section 5, Onboarding) | PUT /me/business_profile, GET, POST /me/channels, POST /me/channels/{id}/verify |
| /dashboard | User | Ranked tenders with score bar, match reason, closing countdown, badges (new, amended, documents locked), feedback buttons; filters kept in the URL; infinite scroll (20 at a time) with a Load more button; save or remove a tender | GET /recommendations, PUT, DELETE /tenders/{id}/save, POST /feedback |
| /tenders/\[id\] | User | AI summary and fields, "Worth knowing" (notable points with page number), "More details" (other facts), low-confidence fields marked "Verify", eligibility, dates, documents (locked badge and portal link), version timeline with change notes, save or remove, feedback buttons with the user's earlier answer. Loading shows Skeleton blocks; TENDER\_NOT\_FOUND shows an EmptyState "Tender not found" with a link to the dashboard; other errors offer "Try again" | GET /tenders/{id}, POST /feedback, PUT, DELETE /tenders/{id}/save |
| /saved | User | Saved tenders, the one that closes first on top, with a Closed, Cancelled or Awarded badge on those that are over; 20 at a time with a Load more button. A tender taken out stays on screen until the page is opened again, so a wrong tap can be undone | GET /recommendations?saved=true, PUT, DELETE /tenders/{id}/save, POST /feedback |
| /settings | User | Alerts: channels with an on / off switch each and, while on, when to send (at once or once a day), add and verify, remove (asks once more), "Stop all alerts" (one PATCH per channel that is on; the list is loaded again after it, so a partial failure shows the real state). Learned preferences: reset (asks once more). Links to /settings/profile | GET, POST /me/channels, PATCH, DELETE /me/channels/{id}, POST /me/channels/{id}/verify, POST /me/feedback/reset |
| /settings/profile | User | Edit the business paragraph and filters in one form, and name and mobile number in another. A 404 on the business profile is read as "none yet" and shows an empty form with examples. Each form is mounted once its data is there, so a refetch never overwrites what is typed | GET, PUT /me/business\_profile, GET, PATCH /me |
| /f/\[token\] | Public (signed link) | Shows the tender and the answer of the link, with optional ReasonChips for Not relevant. "Save my answer" records it, then shows the backend message and a link to the tender. The answer is not sent on load, because mail scanners open every link in an email. | GET, POST /f/{token} |
| /u/\[token\] | Public (signed link) | Unsubscribe page from an alert email: shows the channel, two buttons (stop this channel, stop all alerts), then the backend message with a link to Settings. When the channel is off already, only "stop all alerts" is offered | GET, POST /u/{token} |
| /admin/sources | Admin | Source list with health status (SourcesTable), add a source (SourceForm), pause and resume. Editing a source waits for an edit endpoint in the backend: PATCH /admin/sources/{id} only changes status today | GET, POST /admin/sources, PATCH /admin/sources/{id} |
| /admin/sources/\[id\]/runs | Admin | Collection runs with bot-detection status and errors (RunsTable), newest first, 20 at a time with Load more | GET /admin/sources/{id}/runs, GET /admin/sources (for the name) |
| /admin/dlq | Admin | Failed events and alerts; replay one, or all after a second tap. "Replay all" sends one request per job, one after another: a job the backend refuses is skipped, a server or network failure stops the rest. The API has no paging for this list and no "replay all"; its topic filter is not used yet | GET /admin/dlq, POST /admin/dlq/{id}/replay |
| /admin/metrics | Admin | Failing sources, failed jobs, jobs waiting, alerts sent, alert failure rate, AI cost today ("Not measured" while the API sends null), users; refreshed every minute. Queue lag and feedback rates are not in the API | GET /admin/metrics |

**Changes asked of the backend API** (nivida-backend/docs/api-contracts.md). Until they are made, the web app works without them:

* **GET /tenders/{id}, documents:** add size\_bytes, so DocumentsList can show the file size. The database already stores it.
* **GET /tenders/{id}, protection:** list the values. The web app expects the values of the protection\_status enum in the database: readable, protected, password\_supplied, login\_required, failed (the contract example shows "none").
* **Tender fields that may be missing:** say which fields can be null (for example value, emd, tender\_fee, bid\_opening\_at, completion\_period\_days). The web app shows "Not stated" for a null value.

## 5. Design System and Main Components

| Component | Props / behaviour |
| :---- | :---- |
| TenderCard (molecule) | tender, match (score, reason), feedback, onOpen, onFeedback. Shows title, organisation, location, value in lakh/crore, days left (red under 3 days), badges, FeedbackButtons. Fully keyboard accessible. |
| SaveButton (molecule) | title, saved, onSave(saved). "Save tender" or "Remove from saved"; on the TenderCard and the tender page. |
| FilterBar (molecule) | values, errors, onApply, onClear. State, value range and closing time; the page keeps them in the URL. |
| FeedbackButtons (molecule) | title, value (relevant, reason), onChange(value). Relevant / Not relevant; Not relevant opens ReasonChips. The page passes value and onChange from useGiveFeedback, which shows the answer at once and rolls back with a toast if the request fails. |
| ReasonChips (molecule) | value, onChange(reason). Chips for the reasons of POST /feedback: wrong\_work, wrong\_area, too\_big, too\_small, other; optional. "Update my filters" for location and value waits for the settings page. |
| BusinessDescriptionStep (molecule, a step of the onboarding page) | field, length, onUseExample. Textarea (50-1000 characters, Zod) and example paragraphs. The preview of matching tenders waits for a backend endpoint. |
| BusinessFiltersStep (molecule, a step of the onboarding page) | field bindings, amounts. States and types as checkbox groups, optional value range. |
| ChannelsStep (molecule, a step of the onboarding page) | channels, verifying, type. Adds a channel, then asks for the code sent to it; can be skipped. |
| BusinessProfileForm (molecule) | description, filters, onSubmit. The fields of both onboarding steps (BusinessFields) in one card. |
| AccountForm (molecule) | email, name and phone bindings, onSubmit. |
| ChannelList (molecule) | channels, onToggle, onEnterCode, onRemove. A Switch per verified channel, "Enter code" for the others, Remove with a second tap. |
| ConfirmAction (molecule) | label, question, confirmLabel, open, onOpenChange, onConfirm. Asks once more before something that can't be undone. |
| StepProgress (molecule) | steps, current. Shows which onboarding step the user is on. |
| TenderDetail (molecule) | tender. Title, badges, key facts, summary, Worth knowing, eligibility, More details, DocumentsList, VersionTimeline, source portals; low-confidence fields get a "Verify" badge. The page puts FeedbackButtons under it. |
| DocumentsList (molecule) | documents, portal name. readable and password\_supplied files get a Download link; protected, login\_required and failed files show a lock icon, a badge and the portal link instead. File size waits for size\_bytes in the API (see below). |
| VersionTimeline (molecule) | amendments. Each amendment with its IST date and the AI change note, newest first; an empty list says so. |
| SourceForm (molecule, admin) | Type select (website / api\_json); the settings example and help change with the type; settings must parse as a JSON object before save. Adds a source only (no edit endpoint yet). |
| SourcesTable (molecule, admin) | sources, loading, pendingId, onToggleStatus. Name links to the runs page; StatusBadge for status and last run; Pause / Resume. |
| RunsTable (molecule, admin) | runs, loading, hasMore, loadingMore, onLoadMore. Started, took, status, detail, found, new, error. |
| StatusBadge, EmptyState, Toast (molecules) | Shared by the admin pages and later the user pages; see the design system. |

**Design system.** All colours, type, spacing and components come from the [Nivida Design System](design-system.md) document, which lists every token, type style and component with a preview. The brand colour is blue \#2f80ad (primary-500) for the header, wordmark, focus ring, score bar and icons; buttons and link text use the slightly darker primary-600 (\#266f97) so normal-size white text stays readable (5.5:1), with lighter tints for selected rows and hover; green, amber and red are kept for status (success, warning, error), so status never depends on the brand colour. The tokens are exported to styles/tokens.css and tailwind.config.ts, so components use classes such as bg-primary instead of raw colour codes. Every atom and molecule in the design system has its states (default, hover, focus, disabled, error, loading) defined before it is built.

**Onboarding: open points for the backend API** (nivida-backend/docs/api-contracts.md). The web app works without them:

* **Preview of matching tenders:** no endpoint returns matches for a paragraph that is not saved yet. Step 1 has no preview until there is one.
* **State codes:** the contract only shows UK and UP. The web app sends the codes in lib/states.ts (for example CG, OD, TG, DH); the backend should confirm the full list.
* **WhatsApp:** the backend refuses a WhatsApp channel until it has a provider, so Email is the first and preselected choice.
* **New code for a channel:** adding an unverified channel again sends a new code. The web app does this with the add form; it has no separate button.
* **Feedback reasons:** POST /feedback takes wrong\_area, wrong\_work, too\_big, too\_small and other; the feedback\_reason enum in the architecture document has wrong\_work\_type, wrong\_location, value\_mismatch, not\_eligible and duplicate. Keep one list. The web app follows api-contracts.md.
* **types:** say whether an empty list is allowed, and what it means.

## 6. State, Data Flow and Feedback

* **Server state** lives only in TanStack Query. Keys: \['me'\], \['recommendations', filters\], \['tender', id\], \['feedback'\] (answers given since the app was opened), \['business\_profile'\], \['unsubscribe', token\], \['feedback\_link', token\], \['channels'\], \['admin','sources'\], \['admin','runs', sourceId\], \['admin','dlq'\], \['admin','metrics'\]. Recommendations refresh on window focus and every 5 minutes, page by page, never the whole list (fixes the old dashboard that loaded every tender).

* **Session:** HttpOnly cookie set by the backend; the frontend never stores tokens. useSession() reads /me under \['me'\]; useSignOut() posts /auth/logout and then loads /login as a new page, which also empties the query cache; proxy.ts redirects signed-out users and non-admins, and sends a signed-in user on / to /dashboard. It runs on /, /onboarding, /dashboard, /tenders, /saved, /settings and /admin: with no nv\_session cookie, or an expired one, it sends the user to /login?next=<the page>; on /admin a role other than admin goes to /dashboard. The frontend has no JWT secret, so middleware only reads role and exp from the token payload to decide the redirect; the backend still verifies the signature on every request (401 / 403).

* **Forms:** React Hook Form with Zod schemas that mirror backend rules; backend 422 errors are shown on the matching field.

* **UI state:** Zustand for the sidebar. Dashboard filters live only in the URL, so links can be shared and there is one copy of them.

**Feedback flow in the app.** User taps Not relevant \-\> useGiveFeedback shows the answer at once and feedbackService posts {tender\_id, relevant: false} \-\> ReasonChips opens \-\> a tap on a reason posts again with the reason (the latest answer wins) \-\> on success a toast says "Thanks, you will see fewer tenders like this."; after a plain Not relevant there is no toast, because on a phone it would cover the reasons. Relevant is thanked at once. On failure the answer goes back and an error toast offers retry. From an email the user lands on /f/\[token\], which records the answer without login after one more tap; the reasons wait for the API.

| Situation | What the user sees |
| :---- | :---- |
| Loading | Skeleton cards, never a blank page |
| Empty dashboard | Explains why (no matches yet) and links to improve the business description |
| API error | Toast with retry; error boundary per page with a reload button |
| Session expired (401) | Redirect to /login, then back to the same page |
| Offline | Banner; cached data stays visible |

**Responsive and accessible.** Mobile-first, because most users arrive from WhatsApp on phones; works from 360 px wide. Semantic HTML, labels on all inputs, visible focus, colour contrast AA. Target Lighthouse score of 90 or more for performance and accessibility.

## 7. Testing Strategy

The same pyramid as the backend: many unit tests, fewer integration tests, a few end-to-end journeys. Unit and integration tests mock the API with MSW (Mock Service Worker), so they run without the backend; end-to-end tests run against the real backend stack.

| Level | What is tested | Tools | When it runs |
| :---- | :---- | :---- | :---- |
| Unit | lib/format (INR lakh/crore, IST dates, days left), Zod schemas, services (correct URL and body), hooks with mocked API, atoms and molecules in every state (Button, Badge, FormField, FeedbackButtons optimistic update and rollback, ReasonChips), large molecules with plain props: TenderCard badges and countdown, DocumentsList lock state; pages with MSW | Vitest, React Testing Library, MSW | Every push |
| Integration | Whole pages with the API mocked: login with OTP, onboarding wizard all three steps, dashboard filters and infinite scroll, feedback then list refresh, settings channel verify, admin source form; middleware redirects | Vitest \+ RTL \+ MSW, Next.js test utilities | Every pull request |
| End to end | Real browser on the full docker stack with seeded data (the OTP is read from the Mailpit API at MAILPIT\_URL): sign up with OTP from Mailpit \-\> onboarding \-\> see recommendations \-\> open tender \-\> mark Not relevant with reason \-\> list changes; email link /f/\[token\]; admin adds a source and sees runs; mobile viewport run of the main journey | Playwright (Chromium \+ mobile emulation) | Nightly, on merge to main, and before every phase review |
| Accessibility and visual | axe checks on every page in e2e; screenshots of key pages compared to the last approved ones | @axe-core/playwright, Playwright screenshots | With e2e |

* **Coverage target:** at least 80 percent for components/, features/ and lib/; coverage cannot drop in a pull request.

* **CI pipeline:** ESLint \-\> tsc \-\> Vitest (unit \+ integration) \-\> build; Playwright e2e on main and nightly.

## 8. Phase-wise Development Plan

Frontend work follows the same phases as the backend so that every phase ends with a usable, tested feature. A phase is complete only when its exit criteria pass; it is then reviewed with Pranav Sir, comments are fixed, and the next phase starts.

| Phase | Frontend work | Exit criteria (test complete) |
| :---- | :---- | :---- |
| 1\. Foundation | Repo, CI, Tailwind with design tokens, all atoms and core molecules from the design system, api-client, generated types, layout, login with OTP, middleware | Atom and molecule unit tests in all states; login integration test and first e2e (login) pass; CI green |
| 2\. Collection | Admin: sources list, source form, runs page (add, pause and resume; no edit until the backend has an edit endpoint) | Admin pages integration tests; e2e: admin adds a source (the e2e test makes its signed-in user an admin with SQL through docker compose, as the backend sets admins by hand for now) |
| 3\. Processing \+ AI | Tender detail: AI fields, documents with lock state, version timeline | Component tests for all states (locked, amended); e2e opens a processed tender. Until the backend processor and GET /tenders/{id} exist, the page is built and tested against the API contract with MSW, and the e2e spec is written but skipped; this exit criterion stays open until it runs |
| 4\. Matching | Onboarding wizard, dashboard with ranked TenderCards, filters, infinite scroll, saved | Wizard and dashboard integration tests; e2e onboarding \-\> recommendations |
| 5\. Alerts \+ feedback | FeedbackButtons, ReasonChips, /f/\[token\] page, channel settings and verification, reset learning | Optimistic update and rollback tests; e2e email link feedback and dashboard feedback |
| 6\. Hardening | Admin DLQ and metrics pages, empty/error states, accessibility fixes, performance, production build | All e2e and axe checks green; Lighthouse 90+; go-live review |

**Phase review checklist:** live demo, test report (tests and coverage), screenshots on desktop and mobile, open issues, and any design change written back into this document.
