# Tagaza roadmap: Supabase concepts and everything pending

Deadline: **Sun 20 Dec 2026, 10 PM PKT**. Today is Sat 19 Dec. Style is fixed: cream `#FBF6EA`, ink `#1B1A2E`, vermilion `#D2381F`, Archivo + IBM Plex Mono (+ Noto Naskh for the logo glyph). Do not introduce new colours or fonts.

Legend: [x] done, [ ] pending, (you) = needs your Supabase/account access, (me) = I can do it in the repo.

---

## Part 1. Supabase concepts (what each piece is and why we need it)

| Concept | Plain meaning | What it does for Tagaza |
|---|---|---|
| **Project** | One hosted Postgres database plus auth, storage and an API. | One project holds every shop's data. |
| **Postgres tables** | Normal SQL tables. | `people`, `entries`, `payments`, `promises`, `agent_actions`, `replies`, `activity`, `workspaces`, `members`. |
| **Workspace (multi-tenancy)** | Every row carries a `workspace_id`. | A shop never sees another shop's rows. |
| **Auth** | Built-in email/password (and magic link) accounts, stored in `auth.users`. | Replaces our fake `signIn()`. Gives each user a stable `user_id`. |
| **Signup trigger** | A database function that runs when a user is created. | Auto-creates the workspace, the `members` row and an empty settings row. |
| **RLS (Row Level Security)** | Rules on each table: "a row is visible only if its workspace_id is one of the caller's workspaces". | The real privacy guarantee. If RLS is wrong, data leaks. |
| **anon key** | Public key used in the browser. Safe only because RLS is on. | Used by the Next.js browser and server clients. |
| **service_role key** | Admin key that bypasses RLS. Never in the browser. | Only for the cron route and trusted server code. |
| **`@supabase/ssr`** | Helper that keeps the session in cookies. | Lets server components and route handlers know the user. |
| **Middleware / proxy** | Runs before a page loads. | Logged out visiting `/desk` goes to `/login`. Logged in visiting `/login` goes to `/desk`. |
| **Migrations** | SQL files in `supabase/migrations`, applied in order. | Repeatable schema; rebuild a clean DB for the demo. |
| **Seed SQL** | Script that inserts demo rows. | Fresh demo workspace with realistic data (Tariq, Sana, Bilal...). |
| **Generated types** | `supabase gen types typescript`. | Our `src/types` stay in sync with the schema. |
| **Constraints + indexes** | `not null`, `check (amount > 0)`, foreign keys, index on `(workspace_id, person_id)`. | Bad data cannot be saved; lists stay fast. |
| **Idempotency key** | Unique index such as `(workspace_id, person_id, day)` on pending actions. | Running the agent twice does not create duplicates. |
| **Cron** | Vercel Cron (or `pg_cron`) calls `/api/cron/daily` with `Bearer CRON_SECRET`. | Daily overdue scan drafts reminders. |
| **Realtime (optional)** | Pushes row changes to the browser. | Nice to have: Agent badge updates live. Cut first. |
| **Edge Functions (optional)** | Server code on Supabase. | Not needed; Next.js route handlers do the job. |
| **Environment variables** | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY`, `CRON_SECRET`. | Set locally in `.env.local` and in Vercel. |

Principle: the LLM never acts alone. It only writes `agent_actions` rows with status `pending`. A human approval moves them on.

---

## Part 2. UI work (do this first, end to end)

### 2a. Landing page
- [x] Original palette and fonts restored on the new layout.
- [x] Mobile menu, pricing, FAQ, footer, no video.
- [x] Motion: headline word reveal, self-typing khata with count-up total, ticker, slider that sweeps then hands over, strike-through of "never" list, scroll progress bar, reveal on scroll. Reduced motion respected.
- [ ] Real product shots: swap the ticker for a small embedded desk/agent screenshot once the app is final.
- [ ] Open Graph image, per-page titles, favicon in brand colours (me).
- [ ] Lighthouse pass: LCP under 2.5s, no layout shift from fonts (me).

### 2b. App screens (audit result: all built, on mock data)
Built: login, signup, onboarding (type, agent mode), desk, register, person detail, agent (needs OK / replies / activity), plans, settings, quick-add with voice, dialogs.

Pending UI polish (me):
- [ ] **Motion in the app**, same language as the landing page: count-up on desk totals, new row "writes in" after quick-add, approval card collapses with a tick, toast wording matches button wording.
- [ ] **Loading states**: `Skeleton` component exists but is unused. Add skeletons for desk, register, person, agent (needed once data is async).
- [ ] **Error states**: no `error.tsx`, `not-found.tsx` or `loading.tsx` anywhere. Add global ones in brand style.
- [ ] **Form validation UX**: inline field errors, disabled-while-saving, duplicate-person message with a "open Ali instead" link.
- [ ] **Empty states**: present for register and activity; add for agent tabs (no drafts, no replies) and desk (no overdue).
- [ ] **Voice entry**: works where `SpeechRecognition` exists; add visible fallback text and permission-denied message.
- [ ] **Accessibility**: focus rings on all custom buttons, labels on icon buttons, colour contrast of `ink-soft` on `paper`, dialog focus trap check.
- [x] Horizontal overflow at 375px: fixed on desk (grid track). Re-verify every page after each change.
- [ ] Responsive pass at 375, 768, 1280 for every route, with a screenshot checklist.
- [ ] Settings: workspace name, agent mode, sign out all wired to forms (visual only today).
- [ ] Plans: upgrade stays "Coming soon"; make the limit-reached dialog link here.

Definition of done for UI: every route has loading, empty, error and success states; no overflow at 375px; keyboard-only run through signup, quick-add, approve works.

---

## Part 3. Backend and data (pending)

| # | Task | Owner | Done when |
|---|---|---|---|
| 1 | Create Supabase project, copy URL and anon key | (you) | Keys in `.env.local` |
| 2 | Migration: tables, enums, constraints, indexes | (you) with SQL from me | `supabase db push` succeeds |
| 3 | RLS policies on every table + signup trigger | (you) with SQL from me | Two test users cannot see each other's rows |
| 4 | Seed SQL for demo workspace | me | Fresh signup can load demo data |
| 5 | Supabase clients (browser, server) + proxy for route protection | me | `/desk` redirects when logged out |
| 6 | Real login, signup, logout (replace `signIn()` mock) | me | Account created, workspace row exists |
| 7 | Replace `src/store/ledger.ts` mocks with queries behind the same `server/ledger.ts` signatures | me | Desk, Register, Person show DB data |
| 8 | Server actions + zod: add person, add entry, record payment | me | Totals update after save |
| 9 | Quick-add saves: fuzzy-match person, create if new | me | Typed sentence becomes real entry |
| 10 | `/api/agent/draft`: rules templates by days late, LLM polish, store reasoning JSON | you + me | "Run agent now" fills Needs your OK |
| 11 | `/api/agent/reply`: pasted reply to intent + promise date | you + me | Reply books a check date |
| 12 | `/api/cron/daily` + idempotency + manual run button | (you) | Re-run makes no duplicate pending actions |
| 13 | Approve flow: mark sent, activity log, wa.me link with correct number | me | Send writes an activity row |
| 14 | Dispute handling: chase only the undisputed amount | me | Draft amount excludes disputed part |
| 15 | LLM key removed: rules fallback still works | me | App works with no `LLM_API_KEY` |

Cut line, in order: reply auto-parsing, dispute handling, email channel, detailed reasoning, plans beyond static. Never cut: auth, register/person, quick-add save, draft then approve then WhatsApp.

---

## Part 4. Deploy, test, submit

- [ ] Push repo, deploy skeleton to Vercel early; redeploy after every phase (you: Vercel login).
- [ ] Env vars set in Vercel (all five above).
- [ ] Test checklist: private window signup; quick-add updates Desk; second account sees nothing from first; run agent twice, no duplicates; approve opens WhatsApp with right number and text; LLM key removed still works; 375px and 1280px.
- [ ] README with setup, env vars, architecture sketch, demo account.
- [ ] 60 to 90 second demo clip: type sentence, agent drafts, approve, WhatsApp opens.
- [ ] Confirm with organisers that the earlier mock-up is acceptable under "built during the event".
- [ ] Submit with a two-hour buffer (target 8 PM Sunday).

## Suggested order for the remaining time

1. **Sat evening:** finish UI polish (Part 2b) and commit. Create the Supabase project and run migrations + RLS (Part 3, items 1 to 3).
2. **Sun morning:** auth, data layer, forms, quick-add (items 5 to 9). Deploy.
3. **Sun midday:** agent draft, cron, approve flow (items 10 to 14).
4. **Sun afternoon:** seed, error and empty states, test checklist, README, clip.
5. **By 8 PM:** submit.
