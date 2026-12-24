# Nivida - Design System

Mukesh Singh  \|  18 December 2026  \|  Version 1.0  \|  Used by the Frontend Low Level Design

Nivida shows small and medium businesses in India the government tenders that fit them, explains why, and learns from their feedback. The interface is a working tool used daily, often on a phone straight from a WhatsApp alert: calm, dense with facts, and quick to act on. One brand colour, the blue primary-500 (\#2f80ad), carries the identity; everything else is neutral so status colours and numbers stand out.

The same tokens are exported to styles/tokens.css and tailwind.config.ts in the frontend, so components use classes such as bg-primary and never raw colour codes. Every value below is the one used in code.

# 1. Voice and content

* Write in plain English for business owners, not officials. "Closes in 2 days", not "Bid submission end date: 17/12/2026 15:00".

* Address the user as "you"; Nivida never says "I" or "we" in the interface.

* Sentence case everywhere: buttons, headings, badges ("Save tender", "Documents locked").

* Buttons start with a verb and name the result: "Save tender", "Update my filters", "Replay all".

* Explain recommendations with facts from the tender and the profile: "Why it fits: road work in Garhwal within your 5 crore limit."

* Money in rupees with Indian grouping: "Rs 2.40 crore", "Rs 85 lakh", "Rs 4,50,000" for exact values. Use tabular figures (nv-num).

* Dates and times in IST: "17 Dec 2026, 3:00 pm". Deadlines shown by DaysLeft are always relative ("Closes in 12 days", "Closes in 2 days", "Closes today 3:00 pm").

* Tender IDs exactly as the portal writes them, in mono.

* No emoji, no exclamation marks, no filler such as "Oops\!". Errors say what to do next.

# 2. Colour

* Page background canvas; cards, inputs and dialogs surface; table headers and secondary panels surface-muted.

* Text ink; secondary text ink-muted; placeholders and disabled labels ink-subtle only.

* Brand blue primary-500: the header border and wordmark, ScoreBar fill, icons, focus ring, and headings 24px or larger. White on it is 4.4:1, so never put normal-size text on a primary-500 fill.

* Buttons and links use primary-600 (5.5:1 with on-primary); hover primary-700. Selected and active states use primary-50 behind primary-600 text.

* Status colours mean status only: success / success-bg (relevant, saved, delivered), warning / warning-bg (amended, closing in 3 days or less), danger / danger-bg (cancelled, closed, failed, errors), locked / locked-bg (documents protected or login-only). Each always comes with a word or icon.

* Borders: border for cards and dividers, border-strong for inputs and checkboxes.

* The dark theme mirrors every token; in dark, primary-600 equals primary-500 and takes the dark on-primary text. Every text pair named in the token notes is at least 4.5:1 in both themes.

| Token | Light | Dark | Usage |
| :---- | :---- | :---- | :---- |
| primary-50 | \#eef6fb | \#10232e | Selected row, info banner background, active nav item on surface. |
| primary-100 | \#d5e8f3 | \#163445 | Hover fill for secondary buttons and chips; ScoreBar track. |
| primary-300 | \#73b2d5 | \#3d8bb8 | Focus halo outside the focus ring; illustrations and cover blocks. Never text. |
| primary-500 | \#2f80ad | \#5aaee0 | THE brand blue (\#2f80ad). Header bar, ScoreBar fill, icons, focus ring, large headings 24px+. White text on it is 4.4:1: use it for fills behind 24px+ or bold 19px+ text only; normal-size button text sits on primary-600. |
| primary-600 | \#266f97 | \#5aaee0 | Primary button fill and link text on surface / surface-muted (5.5:1 with on-primary in light). In dark it equals primary-500 and takes dark on-primary text. |
| primary-700 | \#1d5a7c | \#8cc8ec | Primary button hover and pressed; link hover. |
| on-primary | \#ffffff | \#0b141a | Text and icons on primary-500 (24px+ only in light) and primary-600. |
| ink | \#17232c | \#e6edf2 | Body text and headings on surface, surface-muted and canvas. |
| ink-muted | \#51606b | \#a2b2be | Secondary text: organisation, dates, captions, on surface and surface-muted. |
| ink-subtle | \#6b7a85 | \#83949f | Placeholder text and disabled labels on surface; never for information the user needs. |
| border | \#d6dee4 | \#2a3a45 | Card and table borders, dividers. Decorative only. |
| border-strong | \#7d8c97 | \#6c7f8c | Input and checkbox borders (3:1 on surface). |
| surface | \#ffffff | \#111c23 | Cards, inputs, dialogs. |
| surface-muted | \#f4f7f9 | \#17242d | Table header, code blocks, secondary panels. |
| canvas | \#eef2f5 | \#0b141a | Page background behind cards. |
| success | \#1b6e43 | \#5ccf95 | Success text and icons (saved, delivered, relevant) on surface and success-bg; always with a word or icon. |
| success-bg | \#e3f3ea | \#12301f | Background of success badges and banners. |
| warning | \#8a5100 | \#f2b64e | Warning text and icons (closing soon, amended) on surface and warning-bg; always with a word or icon. |
| warning-bg | \#fcf1dc | \#33260d | Background of warning badges (amended, closes in 3 days or less). |
| danger | \#b42318 | \#f48176 | Error text, destructive buttons, failed alerts, on surface and danger-bg; always with a word or icon. |
| danger-bg | \#fdeceb | \#3a1614 | Background of error badges and inline error banners. |
| locked | \#5a4a8a | \#b9a8f0 | Documents-locked badge text and lock icon on surface and locked-bg. |
| locked-bg | \#efebfa | \#241c3d | Background of the documents-locked badge. |

# 3. Typography

* One family: IBM Plex Sans (Google Fonts), with IBM Plex Sans Devanagari for Hindi names and places; IBM Plex Mono for IDs. The font files are in the repo (src/app/fonts, SIL Open Font License), so a build does not need Google. They hold the latin and devanagari characters only.

* Styles: display (landing hero only), h1 page title, h2 section, h3 card and dialog titles, body default, body-sm meta lines and table cells, label labels, buttons and badges, caption helper text and timestamps, mono IDs.

* Body text is 15px. Do not go below 12px.

* Amounts and percentages use tabular figures so columns line up.

Families: sans \= "IBM Plex Sans", "IBM Plex Sans Devanagari", system-ui, \-apple-system, "Segoe UI", sans-serif; mono \= "IBM Plex Mono", Consolas, "Courier New", monospace.

| Style | Size / line height | Weight | Usage |
| :---- | :---- | :---- | :---- |
| display | 32px / 40px | 700 | Landing page hero and empty-state headline only. |
| h1 | 24px / 32px | 700 | Page title, one per page. |
| h2 | 20px / 28px | 600 | Section title inside a page; titles of large sections such as the onboarding step. |
| h3 | 16px / 24px | 600 | TenderCard title, table section, dialog title. |
| body | 15px / 22px | 400 | Default text: descriptions, AI summaries, form help. |
| body-sm | 13px / 20px | 400 | Secondary lines: organisation, location, dates, table cells. |
| label | 13px / 16px | 600 | Form labels, button text, badge text. |
| caption | 12px / 16px | 500 | Timestamps, helper text under inputs, chart axis labels. |
| mono | 13px / 20px | 400 | Tender IDs, reference numbers and code; never for amounts (amounts use body with tabular figures). |
| wordmark | 22px / 28px | 700 | The "Nivida" wordmark in the Header only (section 9). |

# 4. Spacing, radius and elevation

* Spacing comes from the 4px steps space-1 to space-10: 12px (space-3) inside cards, 16px (space-4) between form fields, 24px (space-6) between cards, 32px (space-8) between page sections.

* Radius: radius-sm for badges and checkboxes, radius-md for buttons, inputs and chips, radius-lg for cards and dialogs. radius-full only for avatars and status dots.

* Cards rest on border plus shadow-sm; shadow-md for hover, menus and toasts. No other shadows, no gradients.

| Spacing token | Value | Usage |
| :---- | :---- | :---- |
| space-1 | 4px | Icon to label gap, badge padding top and bottom. |
| space-2 | 8px | Gap between badges and between buttons in a group. |
| space-3 | 12px | Input padding sides, gap inside a TenderCard. |
| space-4 | 16px | Card padding on mobile, gap between form fields. |
| space-5 | 20px | Card padding on desktop. |
| space-6 | 24px | Gap between cards in a list, page padding on mobile. |
| space-8 | 32px | Gap between page sections, page padding on desktop. |
| space-10 | 40px | Top and bottom space of empty states and the landing hero. |

| Radius token | Value | Usage |
| :---- | :---- | :---- |
| radius-sm | 4px | Badges, checkboxes, ScoreBar. |
| radius-md | 8px | Buttons, inputs, chips. |
| radius-lg | 12px | Cards, dialogs, banners. |
| radius-full | 9999px | Avatars and the dot of a status indicator only. |

| Shadow token | Value (light) | Usage |
| :---- | :---- | :---- |
| shadow-sm | 0 1px 2px rgba(23, 35, 44, 0.08) | Cards at rest (with border). |
| shadow-md | 0 6px 16px rgba(23, 35, 44, 0.12) | Hovered card, dropdowns, toasts. |
| focus-ring | 0 0 0 2px \#ffffff, 0 0 0 4px \#2f80ad | Keyboard focus on every interactive element: a 2px gap, then a 2px primary-500 ring (3:1 or more on every surface). The gap uses the surface colour, so in dark it is the dark surface. |

Component sizes that are not on the spacing scale:

| Size token | Value | Usage |
| :---- | :---- | :---- |
| size-checkbox | 18px | Checkbox box. |
| size-textarea-min | 96px | Minimum height of a textarea. |
| size-scorebar-width | 80px | ScoreBar track width. |
| size-scorebar-height | 6px | ScoreBar track height. |
| size-header-height | 60px | Header height (section 8). |
| size-header-border | 3px | Header bottom border in primary-500. |
| size-content | 960px | Widest content column (dashboard). |
| size-content-wide | 1200px | Widest content column of admin pages with tables. |

Control heights use the spacing scale: 40px (space-10) for buttons, inputs and selects; 32px (space-8) for small buttons.

# 5. Components (atomic design)

The UI is built with atomic design. A level uses only the levels below it.

* **Atoms** (Button, Input, Checkbox, Badge, Spinner) are common to the whole UI. Use them as they are; never restyle an atom inside a feature. A new need becomes a new variant here first.

* **Molecules** are everything between an atom and a page. Small ones (FormField, FeedbackButtons, DaysLeft, ScoreBar, StatusBadge, EmptyState, Toast) group a few atoms for one job. Large ones (TenderCard, Header, LoginForm, SourceForm, SourcesTable, RunsTable, TenderDetail, DocumentsList, VersionTimeline; later FilterBar, OnboardingWizard steps) are whole sections of a screen built from atoms and smaller molecules. All molecules only take props.

* **The page is the only organism.** It calls the hooks for data, passes data and callbacks to molecules, and places them in a layout. It adds no styling of its own beyond layout.

* Class names follow the component: nv-btn, nv-input, nv-badge--warning, nv-card\_\_title.

## 5.1 Atoms

### Button

![Diagram](images/design-system-image1.png)

An atom: one action the user can take, in five variants and two sizes. Common to the whole UI; never restyle a button inside a feature.

* **Variants:** nv-btn--primary (one per view: the main action, primary-600 fill, on-primary text), nv-btn--secondary (other actions), outline (a choice such as Relevant or a reason chip: surface, border-strong, ink text), nv-btn--ghost (Cancel, toolbar actions), nv-btn--danger (only for destructive actions such as deleting a source).

* **Sizes:** default 40px high; nv-btn--sm 32px inside cards, tables and filter bars.

* **The consumer provides** the label (a verb first: "Save tender", not "OK"), an optional 16px icon before the label, disabled or aria-disabled, and the click handler.

* **States:** hover darkens to primary-700; keyboard focus shows focus-ring; disabled uses surface-muted and ink-subtle. While a request runs, keep the width, show a Spinner in place of the icon and change the label ("Saving…"); the button is disabled meanwhile.

* **Pressed:** a choice that is on or off sets aria-pressed and, while on, takes a tone: primary (primary-50 fill, primary-600 text and border), success or danger (the tone on its -bg colour).

* **Don't** put two primary buttons side by side, or use the brand blue primary-500 as a fill behind normal-size text (it is 4.4:1 with white).

### Input

![Diagram](images/design-system-image2.png)

An atom: a single-line text box (input.nv-input) or a multi-line one (textarea.nv-input). Always used inside a FormField molecule, which adds the label, help text and error.

* **The consumer provides** value, onChange, placeholder (an example, never the label), aria-invalid="true" when the field has an error, and disabled. A ref is passed to the input, so a form library can register it. Input and Textarea have a mono variant (IBM Plex Mono, the mono type style) for codes such as a cron schedule or JSON settings; Select and Textarea take a ref the same way.

* **Sizes:** 40px high; textarea at least 96px and resizable vertically. Text is body, placeholder ink-subtle.

* **Border** border-strong (3:1 on surface), danger when invalid, primary-500 plus focus-ring on focus.

* **Don't** use the placeholder as the only label, or show amounts without the rupee sign and lakh/crore grouping.

### Checkbox

![Diagram](images/design-system-image3.png)

An atom: a native checkbox with its label, used for multi-select filters (states, work types) and settings.

* **The consumer provides** the label text, checked and onChange. The whole label is clickable.

* **Look:** 18px box, border-strong border, primary-600 fill and on-primary tick when checked, focus-ring on keyboard focus.

* **Don't** use a checkbox for a single on/off setting that applies at once; use a Switch in that case.

### Switch

An atom: a single on/off setting that applies at once, such as alerts on one channel.

* **The consumer provides** label (for screen readers: "Alerts on WhatsApp, +919876543210"), checked and onChange(checked).

* **Look:** a space-10 by space-6 track with radius-full and an 18px round thumb. On: primary-600 fill, thumb at the right. Off: surface-muted with a border-strong border, thumb at the left. The word On or Off stands next to it, so colour never carries the state alone.

* **Don't** use it in a form that is saved with a button; use a Checkbox there.

### Badge

![Diagram](images/design-system-image4.png)

An atom: a short label that states a fact about a tender or record. Text is label size (13px, 600).

* **Tones:** neutral (work type, source), nv-badge--info (new), nv-badge--success (relevant, delivered), nv-badge--warning (amended), nv-badge--danger (cancelled, failed), nv-badge--locked (documents protected or login-only).

* **Always a word**, with an optional 12px icon: colour never carries the meaning alone.

* **The consumer provides** the tone and the text (one or two words, sentence case).

* **Don't** make badges clickable; use a chip (ReasonChips) for choices.

### Spinner

![Diagram](images/design-system-image5.png)

An atom: shows that a short action is running (under about 3 seconds), such as saving or sending feedback.

* **The consumer provides** an aria-label that says what is loading.

* For whole lists and pages use skeleton cards instead, so the layout does not jump.

* Slows down when the user prefers reduced motion.

### Select

An atom: a native select (select.nv-input) for one choice from a short list, such as the source type. Always inside a FormField.

* **Look:** the same as Input (40px, border-strong, danger when invalid, focus-ring), with a 16px chevron icon at the right.

* **The consumer provides** the options, value, onChange, aria-invalid and disabled.

### Link

An atom: text that goes to another page (a.nv-link).

* **Look:** primary-600 text, underlined; hover primary-700; focus-ring on keyboard focus.

* **Variant button:** the look of a primary Button (40px high), for a link that is the main next step, such as "Start with your email" on the landing page. Use a Button for anything that does not go to another page.

* **The consumer provides** the href and the text, which names where it goes ("Open on the portal", not "Click here"). Links to other sites open in a new tab and say so to screen readers.

### Skeleton

An atom: a grey block in the shape of content that is loading, so the layout does not jump.

* **Look:** a block in the border colour (decorative) with radius-md that pulses gently; still when the user prefers reduced motion.

* Hidden from screen readers; the list or page that shows skeletons carries aria-busy.

### Icon

An atom: one Lucide outline icon on the grid in section 7 (12px in badges, 16px in buttons, 20px in navigation), in the text colour of its element.

* **The consumer provides** the icon and its size, and a label only when the icon is the only content of its element; otherwise the icon is hidden from screen readers.

## 5.2 Molecules

### FormField

![Diagram](images/design-system-image6.png)

A molecule: Label \+ Input (or Checkbox group) \+ help text or error. Every form control in Nivida sits in a FormField.

* **The consumer provides** label, the control, optional help, and error (from the zod schema or a backend 422).

* **Order:** label (label style, ink), control, then help (caption, ink-muted) or error (caption, danger, with the alert icon). An error replaces the help text.

* **Errors** say what to do ("Enter a number, for example 50000000"), not only what went wrong.

* Connect the label with for/id and the help or error with aria-describedby.

### FeedbackButtons

![Diagram](images/design-system-image7.png)

A molecule: two Buttons (Relevant / Not relevant) and, after Not relevant, the ReasonChips. It is the recommendation feedback loop on screen.

* **The consumer provides** the tender title (names the group for screen readers), the current answer (relevant true or false, with an optional reason, or none) and onChange(answer).

* **Behaviour:** the pressed button shows aria-pressed="true" (success or danger tone) at once (optimistic); if the request fails it goes back and a toast offers retry. Reasons are optional and one tap each. An answer can be changed but not taken back, so tapping the pressed button again does nothing.

* **ReasonChips:** "Why? (optional)" over small outline Buttons, one per reason that POST /feedback accepts: Wrong type of work (wrong\_work), Wrong location (wrong\_area), Value too high (too\_big), Value too low (too\_small), Other reason (other). The picture still shows "Not eligible" and "Already knew"; the API has no value for them, so they fall under Other reason. "Update my filters" for location and value waits for the settings page.

* **Mobile:** Relevant and Not relevant share the full width.

* **Don't** add a third button or a free-text box here; the dashboard keeps this to one tap.

### DaysLeft

![Diagram](images/design-system-image8.png)

A molecule: clock icon \+ the time left to bid, worked out from closing\_at in IST.

* **The consumer provides** closingAt (ISO date-time).

* **Tones:** ink-muted for 4 days or more ("Closes in 12 days"); warning for 3 days or fewer ("Closes in 2 days", "Closes tomorrow", "Closes today 3:00 pm"); danger once closed ("Closed").

* Always words, never only a colour or a number.

### ScoreBar

![Diagram](images/design-system-image9.png)

A molecule: how well a tender fits the business, from the recommendation score (0 to 1\) shown as a percentage.

* **The consumer provides** score (0 to 1).

* Track primary-100, fill the brand blue primary-500, value in label with tabular figures and the word "match". The track is size-scorebar-width by size-scorebar-height with radius-sm.

* **Don't** colour it red or green: a low score is not an error. Sort by it; don't explain it here (the match reason line on the TenderCard does that).

### StatusBadge

A small molecule: a Badge whose tone, icon and word come from a status, so the same status always looks the same on every admin screen.

* **The consumer provides** the kind (source or run) and the status value from the API. A missing last run shows the neutral "Never run".

* **Source status:** active is success "Active" with a check; paused is neutral "Paused" with a pause icon.

* **Run status:** ok is success "Succeeded" with a check; failed is danger "Failed" with an alert icon; blocked is danger "Blocked" with a shield icon; layout\_changed is warning "Layout changed" with a layout icon.

* Always a word and an icon; never colour alone.

### EmptyState

A small molecule: what to show when a list has nothing in it, or could not be loaded.

* **The consumer provides** a 20px icon, a title, one or two sentences that say why it is empty and what to do next, and optionally one action (a Button or Link).

* **Look:** centred, space-10 above and below, icon primary-500 (danger for a load error), title h3 ink, text body ink-muted, the action under the text.

* A load error uses the same layout: the backend error.message as the text and a secondary "Try again" button.

### Toast

A small molecule: a short message about an action that just finished, such as "Source added" or a failed pause with Retry.

* **The consumer provides** the tone (success or danger), the message, an optional action (label and handler, for example "Retry") and onDismiss.

* **Look:** surface, border, radius-lg, shadow-md, space-3 padding; a 16px check (success) or alert icon (danger) in the tone colour, the message in body-sm ink, then the action as a small ghost Button and a small ghost "Dismiss" button. Fixed at the bottom of the viewport, space-4 from the edges on mobile and bottom-right on desktop, at most max-w-sm wide.

* Success toasts use role status and close after 5 seconds; danger toasts use role alert and stay until dismissed or acted on.

* Errors show the backend error.message as it is.

## 5.3 Large molecules

### Header

![Diagram](images/design-system-image10.png)

A large molecule: the top bar of the signed-in app. The wordmark "Nivida" in the brand blue primary-500 (22px bold, a large-text use), navigation, the user's initials and a ghost "Sign out".

* **The consumer provides** the current route (sets aria-current="page"), the user's name for the initials (the email while a new user has no name yet) whether the user is an admin, onSignOut and signingOut ("Signing out…").

* **Links:** Dashboard, Saved and Settings. A link stays current on the pages under it (Settings on /settings/channels).

* **Look:** size-header-height (60px) on a surface background with a size-header-border (3px) primary-500 bottom border; the wordmark uses the wordmark type style; links ink-muted (surface-muted on hover), the current one primary-600 on primary-50; the initials sit in a 32px primary-50 circle (radius-full) in primary-600, with "Signed in as <name>" for screen readers.

* Admin users see one more link, Admin (to /admin/sources, current on every /admin page). On mobile (under md) the links and Sign out move into a ghost "Menu" button with aria-expanded; the menu opens under the header with shadow-md, above the page content and closes on Escape, on a link and on a new page.

* There is no logo yet: the wordmark is plain type.

### LoginForm

A large molecule: the sign-in card of /login. The wordmark, the h1 "Sign in", then one of two steps.

* **Email step:** a FormField "Email" (type email, autocomplete email) and a full-width primary "Send code" button ("Sending code…" while it runs).

* **Code step:** the backend message after the code was sent (role status, body-sm ink-muted), a FormField "6-digit code" (numeric keyboard, autocomplete one-time-code, help "The code works for 10 minutes."), a full-width primary "Sign in" button ("Signing in…"), and two small ghost buttons: "Use another email" and "Send a new code".

* **The consumer provides** the step, the email, the input bindings from the form library, the field errors, a form error, the notice, the busy states and the four callbacks. Props only; the page owns the forms and the requests.

* **Errors:** field errors under the field (FormField); any other error, such as a rate limit, in an inline banner above the form (role alert, danger-bg, danger text with the alert icon, radius-lg), worded as the backend sent it.

* **Look:** surface card with border, shadow-sm and radius-lg, at most max-w-sm wide, padding space-4 on mobile and space-5 on desktop, centred on the canvas.

### StepProgress

A small molecule: where the user is in a short wizard, above the step on /onboarding.

* **The consumer provides** the step names in order and the index of the current one.

* **Look:** "Step 2 of 3" in body-sm ink-muted, then the names in a numbered row in label; the current one primary-600 with aria-current="step", a finished one with a check in place of its number and "(done)" for screen readers. The names are not links: the steps have their own Back button.

### BusinessDescriptionStep

A large molecule: step 1 of /onboarding, the business in the user's own words.

* **Fields:** "Your business", a Textarea of 6 rows. The help shows the limits and the count: "50 to 1000 characters. You have written 12."

* **Examples:** three small secondary buttons (Civil contractor, IT supplier, Manpower services). A tap fills the box and the user edits it.

* **The consumer provides** the input binding, the length, the errors, onUseExample and onSubmit. Primary button "Continue"; nothing is sent to the backend until step 2.

### BusinessFiltersStep

A large molecule: step 2 of /onboarding, the hard filters for matching.

* **Fields:** States (a Checkbox for each of the 36 states and union territories; one column on mobile, three from md up), Minimum and Maximum tender value (Rs, optional; the help repeats a typed amount as "Rs 10 lakh"), Types (Tenders, Grants, Auctions, Requests for proposal).

* **The consumer provides** the input bindings (one binding for all the boxes of a group), the errors, the two amounts as numbers, submitting, onSubmit and onBack. Primary "Save and continue" ("Saving…"), ghost "Back".

### BusinessFields and BusinessProfileForm

BusinessFields holds the fields of the two steps above, DescriptionField and FilterFields, so onboarding and settings look the same. BusinessProfileForm puts both in one card, "Your business", with a primary "Save business" ("Saving…"). The examples show only while no profile is saved, because a tap would replace the user's own text.

### AccountForm

A large molecule in settings: Name and Mobile number, both optional, with a secondary "Save account". The sign-in email stands in the intro as text, because the API can't change it. An empty box clears the field.

### ChannelsStep

A large molecule: step 3 of /onboarding, where alerts are sent.

* **Channel list:** type, address and a Badge, Verified (success) or Not verified (warning) with a small secondary "Enter code" that opens the code form again. Left out when empty.

* **Add form:** "Send alerts on" (WhatsApp or Email) and the address, whose label, keyboard and help follow the type; button "Send code".

* **Code form**, in place of the add form after a code was sent: "6-digit code" with help that names the address; primary "Verify", ghost "Cancel".

* **Leaving:** with no verified channel, a ghost "Skip for now" and a line that says no alerts are sent without one; with one, a primary "Go to dashboard" ("Send code" is then secondary, so there is one primary button).

* **Look of all three steps:** a surface card with border, radius-lg, shadow-sm, an h2, one sentence in ink-muted, and any other error in the danger banner of LoginForm.

### ChannelForms

Two small molecules shared by ChannelsStep and Settings: AddChannelForm (type and address, "Send code") and VerifyChannelForm (the 6-digit code, "Verify", "Cancel"). They look as described in ChannelsStep.

### ChannelList

A large molecule: the alert channels in Settings.

* **The consumer provides** the channels, onToggle, onTimingChange, onEnterCode, onRemove and which channel's "Remove" question is open.

* **Each row:** type, address, and a Switch when the channel is verified; otherwise the badge Not verified (warning) and a small outline "Enter code", because the API turns on verified channels only. A channel that is on also has a FormField "When to send on Email" with a Select: At once, or Once a day, at 8:00 am (help: "A tender that closes before the next email is sent at once."). Under it a ConfirmAction "Remove".

### ExampleMatch and HowItWorks

Two molecules of the landing page. ExampleMatch is a figure captioned "Example": what a user writes, then the tender it finds with ScoreBar, "Why it fits", value and time left. The data is fixed and nothing in it can be tapped, so it never reads as a real tender. HowItWorks shows numbered steps (number in h2 primary-600, h3 title, body ink-muted), one column on mobile and three from md up.

The landing page itself: wordmark and "Sign in" at the top without the header border, one display headline, one button Link, then the steps. No prices, customer names, numbers of users or reviews unless they are real.

### AdminNav

A small molecule above every admin page: Sources, Failed jobs, Metrics. Same link look as the Header; the current link has aria-current="page" and stays current on the pages under it.

### FailedJobsTable

A large molecule on /admin/dlq, with the table look of SourcesTable. Columns: Failed (IST), Job (topic in mono, number under it), Tries, Error (danger, "Not recorded" when missing) and a small outline "Replay". The consumer provides jobs, loading, replayingIds and onReplay.

### MetricTiles

A large molecule on /admin/metrics: single numbers side by side, one column on mobile, three from md up. Each tile is a surface card with the label (label, ink-muted), the value (h1, tabular figures) and a note (body-sm). A tile that needs a look shows its value in danger with a warning icon, never by colour alone. No charts: the full numbers live in Grafana.

### PublicCard and UnsubscribeCard

PublicCard is the card of a page that opens from an alert email without login: the wordmark, an h1 and the content, with the look and width of LoginForm. The "Page not found" and "This page could not be shown" screens use it too.

UnsubscribeCard is a PublicCard with the masked address and two full-width buttons: primary "Stop alerts on this email" (or "this WhatsApp number") and outline "Stop all alerts". While one is sent both are disabled. When the channel is off already, only "Stop all alerts" is left.

### ConfirmAction

A small molecule: asks once more, in place, before something that can't be undone (removing a channel, clearing learned preferences).

* **The consumer provides** label, question, confirmLabel, open, onOpenChange, onConfirm and busy. A subject is added to the label for screen readers when several look the same.

* **Look:** a small ghost Button; when open, the question in body-sm, then a small danger Button that repeats the action ("Remove channel", not "Yes") and a ghost "Cancel", which gives the focus back to the first button.

### SourcesTable

A large molecule (admin): the portal sources on /admin/sources with their health.

* **The consumer provides** the sources (as GET /admin/sources returns them), loading, the id of a source whose status is changing, and onToggleStatus(source).

* **Columns:** Source (name as a Link to its runs page, base URL under it in body-sm ink-muted), Type ("Website", "JSON API", "RSS" or "Browser"), Schedule (the cron in mono, with "UTC" in caption), Status (StatusBadge source), Last run (StatusBadge run, with "41 found, 6 new" in body-sm and tabular figures), Last success and Next run (IST date and time, or "Never" / "Paused" in ink-muted), and an action: a small secondary "Pause" or "Resume" button that shows a Spinner while the request runs.

* **Look:** a table on surface with border, radius-lg and shadow-sm; header row surface-muted with label ink-muted; cells body-sm with space-3 padding; rows divided by border. Headers, dates, URLs and types stay on one line; on narrow screens the table scrolls sideways inside its card, never the page.

* **Loading:** five rows of Skeleton lines, with aria-busy on the table. Empty: an EmptyState (the page provides it).

### SourceForm

A large molecule (admin): the form that adds a portal source. The API can add a source and pause or resume it; it cannot change one yet.

* **Fields (each in a FormField):** Name; Type (Select: Website, JSON API); Base URL (type url); Schedule (5-field cron in UTC, in mono, help "For example 0 */2 * * * runs every two hours (UTC)."); Settings (Textarea in mono).

* **Settings change with the type:** the placeholder and help show the keys that type reads. Website: CSS selectors and paging, for example { "list_selector": "#activeTenders tr", "pages": 3 }. JSON API: the JSON paths of the field map. The text must be a JSON object before the form is sent ("Settings must be a JSON object, for example { \"pages\": 3 }."); an empty box sends {}.

* **The consumer provides** the input bindings from the form library, the field errors (Zod, a backend 422, or SOURCE\_NAME\_TAKEN under Name), a form error, submitting, the current type, onSubmit and onCancel.

* **Buttons:** primary "Add source" ("Adding source…" while it runs) and ghost "Cancel".

* **Look:** a surface card with border, radius-lg and shadow-sm, title h2 "Add a source", fields space-4 apart; Name and Type side by side from md up.

### RunsTable

A large molecule (admin): the collection runs of one source, newest first, on /admin/sources/[id]/runs.

* **The consumer provides** the runs (as GET /admin/sources/{id}/runs returns them), loading, hasMore, loadingMore and onLoadMore.

* **Columns:** Started (IST date and time), Took (seconds, from started\_at to finished\_at, tabular figures), Status (StatusBadge run), Detail (the classifier result in words: OK, Rate limited, Needs JavaScript, Blocked, Captcha, Layout changed, Error; a dash when null), Found and New (tabular figures, right-aligned), Error (body-sm danger, up to max-w-sm wide before it wraps; a dash when null).

* **Look and loading:** the same table look as SourcesTable. Under the table a secondary "Load more runs" button while there are more pages ("Loading…" while it runs).

### FilterBar

A large molecule: the filters above the dashboard list.

* **Fields (each in a FormField):** State (Select, "All my states" first), Minimum and Maximum value (Rs), Closing (Any time, in 3, 7, 14 or 30 days). Four columns from md up, one on mobile.

* **The consumer provides** the filters in use as text, the errors, onApply(values) and onClear. Nothing changes until "Apply filters" (small, secondary); a ghost "Clear filters" shows only while a filter is set.

* **Look:** a surface card with border, radius-lg, shadow-sm and space-4 padding.

### TenderCard

![Diagram](images/design-system-image11.png)

A large molecule: one recommended tender on the dashboard and in Saved. Built from atoms and smaller molecules: Badge, ScoreBar, DaysLeft, FeedbackButtons.

* **The consumer provides** tender (title, organisation, district, external ID, value, closing date, status, documents status, work type), match (score, one-line reason) onOpen and onFeedback; the page gets the answer and onFeedback from useGiveFeedback and passes them down.

* **Layout:** title (h3, links to the tender page) and meta line (body-sm, ink-muted; ID in mono); ScoreBar top right; badges; the match reason starting "Why it fits:"; footer with value (Rs, lakh/crore, tabular figures), DaysLeft and the save Button, then FeedbackButtons on a row of their own, so the reasons can open under them.

* **What the API sends today:** GET /recommendations has no district, external ID, work type or first-seen time, so the card shows title, department, state, value, closing date, score, reasons, the Amended and Documents locked badges, whether it is saved and the user's earlier answer. A saved tender can also be Closed, Cancelled or Awarded, and shows no ScoreBar when its score is 0.

* **Saving:** SaveButton (a molecule of its own, also on the tender page): a small ghost Button in the footer, "Save tender" with a bookmark icon or "Remove from saved" with a ticked one; the tender title is added for screen readers. It changes at once; if the request fails it goes back and a toast offers Retry.

* **Badges shown:** New (first 24 hours), Amended (with the latest change note on the tender page), Documents locked, Cancelled, work type. At most four; drop work type first.

* **Mobile (under 600px):** ScoreBar moves under the title; FeedbackButtons fill the footer width.

* **Don't** show the AI summary here (it belongs on the tender page) or add a coloured left border.

### TenderDetail

A large molecule: the whole tender on /tenders/[id], as GET /tenders/{id} returns it. Built from atoms and smaller molecules: Badge, DaysLeft, Link, DocumentsList, VersionTimeline.

* **The consumer provides** the tender. This molecule has no state of its own. The page puts FeedbackButtons under it, below "Is this tender relevant for you?", and SaveButton between them.

* **Order, top to bottom:**
  1. Title (h1) and a meta line (body-sm, ink-muted): department, state, NIT number in mono.
  2. Badges: Amended (warning, when there are amendments), Documents locked (locked, when a document is password protected or login-only), and the status when it is not open: Cancelled (danger), Closed or Awarded (neutral).
  3. Key facts in a grid of label (label, ink-muted) over value (body, ink, tabular figures): Value and EMD (Rs, lakh/crore), Tender fee (Rs, exact), Closes (IST date and time, with DaysLeft under it), Bid opening (IST date and time), Published (IST date), Completion period ("180 days"). A missing value shows "Not stated" in ink-muted. Two columns on mobile, three from md up.
  4. "Summary": the AI summary in body.
  5. "Worth knowing": the notable points, each a title (body, 600) with its detail (body-sm) and "Page 4" (caption, ink-muted). Left out when the list is empty.
  6. "Eligibility": a bulleted list. Left out when empty.
  7. "More details": the other facts as a two-column list of label and value, with the page in caption. Left out when empty.
  8. "Documents": DocumentsList.
  9. "Changes": VersionTimeline.
  10. "Published on": the source portals, each a Link to the tender on that portal (opens in a new tab).

* **Low-confidence fields** (those in low\_confidence\_fields): the value gets a neutral Badge "Verify" with a help icon, and one note above the key facts says "Fields marked Verify were read by AI with less certainty. Check them in the documents." The note shows only when at least one field is marked. The badge is a word, so colour never carries the meaning.

* **Look:** sections are h2 with space-6 between them, inside the size-content (960px) column. Key facts sit in a surface card with border, radius-lg and shadow-sm.

* **Don't** show the match score here (it belongs to the dashboard) or hide a section's heading when it has content.

### DocumentsList

A large molecule: the files of a tender and whether the user can open them.

* **The consumer provides** the documents (name, url, protection) and the portal name.

* **Each row:** a file icon, the name, and what the user can do, by protection:
  * readable, password\_supplied: a Link "Download" to the file.
  * protected: a lock icon, a locked Badge "Password protected" and a Link "Open on portal".
  * login\_required: a lock icon, a locked Badge "Login needed" and a Link "Open on portal".
  * failed: a lock icon, a neutral Badge "Couldn't open" and a Link "Open on portal".
  The portal link opens in a new tab; its label names the file for screen readers ("Open NIT.pdf on portal").

* **File size** is not shown yet: the API does not send it. It is shown after the API adds size\_bytes (see frontend-lld.md, section 4).

* **Look:** a list on surface with border and radius-lg, rows divided by border with space-3 padding; the name in body and the action on the right, under the name on mobile. Empty: "No documents were published with this tender." in body-sm ink-muted.

### VersionTimeline

A large molecule: what changed in a tender since it was first published.

* **The consumer provides** the amendments (at, change).

* **Each entry**, newest first: the IST date and time (body-sm, 600) and the AI change note (body). Entries sit on a vertical line in the border colour with a small warning-coloured dot for each change; the list is an ordered list with the newest first.

* **Empty:** "No changes since it was published." in body-sm ink-muted.

# 6. States and interaction

* Every interactive element shows focus-ring on keyboard focus (2px gap, then a 2px brand-blue ring).

* Hover changes background, never size or position.

* Disabled: surface-muted fill, ink-subtle text, no shadow.

* Loading: skeleton cards for lists and pages; a Spinner with a label for short actions. Keep button width while it shows "Saving…".

* Feedback is optimistic: show the choice at once and roll back with a toast if the request fails.

* Motion is short (120ms colour transitions); respect reduced motion.

# 7. Iconography

* Outline icons on a 16px grid, 1.6px stroke, round caps; 16px in buttons, 12px in badges, 20px in navigation. Icons take the text colour of their element.

* The icons in the previews are drawn for this system; use the same style from Lucide when building, and flag any icon that does not match.

* An icon never stands alone without a label or aria-label.

# 8. Layout

* Mobile first: works from 360px wide. Content column up to size-content (960px) on the dashboard; tables can widen to size-content-wide (1200px) for admin pages.

* Page padding space-6 on mobile, space-8 on desktop.

* The header is 60px: surface with a 3px primary-500 bottom border.

# 9. Brand mark

* The browser tab icon (src/app/icon.svg) is a white N on primary-500, until there is a logo.

* There is no logo yet. Set the wordmark "Nivida" in IBM Plex Sans Bold, primary-500, at 22px or larger.
