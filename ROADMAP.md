# Tagaza roadmap: where we are, and everything pending

Deadline: **Sun 20 Dec 2026, 10 PM PKT**. Today is Sat 19 Dec. Target: submit by **8 PM Sunday**, leaving a two-hour buffer.
Style is fixed: cream `#FBF6EA`, paper `#F2EADB`, ink `#1B1A2E`, vermilion `#D2381F`, Archivo + IBM Plex Mono (+ Noto Naskh for the logo glyph). Hard 1.5px ink borders and offset shadows. Do not add new colours or fonts.

Legend: [x] done, [ ] pending. **(you)** needs your Supabase, Vercel or LLM account. **(me)** I can do it in the repo.

---

## 0. Status snapshot

| Area | State |
|---|---|
| Landing page | Done. Compact notepad hero, text motion, ticker, tone slider, pricing, FAQ, mobile menu |
| Auth screens + onboarding | Built, mock login |
| Desk, Register, Person, Agent, Plans, Settings | Built on mock data (zustand store) |
| Quick-add + parser + voice | Built, in-memory only |
| Error, not-found, loading screens | Added (`error.tsx`, `not-found.tsx`, `(app)/loading.tsx`) |
| Logo goes home, brand favicon | Done |
| Database, real auth, API routes, agent, cron | **Not started** |
| Deploy | **Not started** |

---

## 1. UI work still open (finish first, about 3 hours)

### 1a. Landing
- [ ] Open Graph + Twitter image and per-route titles (me). Needs a 1200x630 PNG built from the logo and headline.
- [ ] PNG favicon set (32, 180 apple-touch, 192/512) for Safari and iOS (me).
- [ ] Add a small pause button to the notepad if you want strict accessibility (auto-moving content over 5s should be pausable). Today it pauses on hover and focus only.
- [ ] Lighthouse pass: LCP under 2.5s, CLS near 0, fonts preloaded (me).
- [ ] Decide notepad flip mode in `khata-pad.tsx`: `FLIP = "side" | "top" | "alternate"` (default alternate).

### 1b. App screens (all built; these are the gaps)
- [ ] **Motion language** carried into the app, same easing: desk totals count up; a saved quick-add row "writes in"; approving a draft collapses the card with a tick; toasts reuse the button's wording.
- [ ] **Loading states**: wire `loading.tsx` per route and per-card skeletons once data is async (desk, register, person, agent).
- [ ] **Empty states**: agent tabs (no drafts, no replies), desk (no overdue), person (no entries). Each needs one clear next action.
- [ ] **Forms**: inline field errors, disabled-while-saving buttons, duplicate-person message with "open Ali instead", phone number format hint (03XX-XXXXXXX to 92XXXXXXXXXX).
- [ ] **Voice entry**: show a visible fallback and a clear permission-denied message where `SpeechRecognition` is missing (Firefox, some Safari).
- [ ] **Settings**: workspace name, agent mode, sign out are visual only; hook to real updates later.
- [ ] **Plans**: limit-reached dialog should link to Plans; Pro stays "Coming soon".
- [ ] **Accessibility**: visible focus ring on every custom control, labels on icon-only buttons, contrast of `ink-soft` on `paper`, dialog focus trap, tab order through approve flow, `aria-live` on toasts.
- [ ] **Responsive**: re-verify 375, 768, 1280 on every route after each change (desk overflow was fixed; keep checking).
- [ ] **Browser matrix**: Chrome, Edge, Safari iOS (3D flip and `inert` behave), Firefox.
- [ ] **Performance**: no layout shift in app frame, lazy-load dialogs, check bundle size of landing.

**UI definition of done:** every route has loading, empty, error and success states; no overflow at 375px; the full flow (signup, quick-add, approve) works by keyboard alone; Lighthouse accessibility 95+.

---

## 2. Supabase concepts (what each piece is and why we need it)

| Concept | Plain meaning | Role in Tagaza |
|---|---|---|
| Project | One hosted Postgres + auth + API | One project holds every shop |
| Tables | Normal SQL tables | `workspaces, members, people, entries, payments, promises, agent_actions, replies, activity` |
| Multi-tenancy | Every row has `workspace_id` | A shop never sees another shop's rows |
| Auth | Email/password accounts in `auth.users` | Replaces fake `signIn()` |
| Signup trigger | DB function run on user creation | Creates workspace + member row |
| **RLS** | Per-table rules for who can read or write a row | The real privacy guarantee |
| anon key | Public key for the browser | Safe only because RLS is on |
| service_role key | Admin key that bypasses RLS | Server only; cron route |
| `@supabase/ssr` | Cookie-based session helper | Server components know the user |
| Proxy/middleware | Runs before a page | Logged out `/desk` goes to `/login` |
| Migrations | Ordered SQL files | Repeatable schema, clean rebuilds |
| Seed SQL | Demo rows | Fresh demo workspace |
| Generated types | `supabase gen types typescript` | `src/types` stay in sync |
| Constraints/indexes | `check (amount > 0)`, FKs, `(workspace_id, person_id)` | Bad data cannot be saved; lists stay fast |
| Idempotency | Unique index on pending actions | Running the agent twice makes no duplicates |
| Cron | Vercel Cron calls `/api/cron/daily` with `Bearer CRON_SECRET` | Daily overdue scan |
| Realtime (optional) | Pushes row changes | Live Agent badge. Cut first |
| Edge Functions (optional) | Server code on Supabase | Not needed; Next.js route handlers do it |

Rule: the LLM never acts alone. It only writes `agent_actions` rows with status `pending`. A human approval moves them on.

---

## 3. Backend build, in detail

### 3.1 Setup (you)
1. Create Supabase project (region closest to Pakistan: Mumbai or Singapore).
2. Copy Project URL, anon key, service_role key.
3. Create `.env.local` with: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY` (Groq or Gemini, free), `CRON_SECRET` (any long random string).
4. In Supabase Auth settings: allow email signups; for the demo turn **off** email confirmation so judges can sign up instantly.

### 3.2 Schema (me writes SQL, you run it)
- `workspaces(id uuid pk, name, business_type, agent_mode, plan, person_limit int default 10, created_at)`
- `members(workspace_id fk, user_id fk auth.users, role, pk(workspace_id,user_id))`
- `people(id, workspace_id, name, phone, email, note, created_at)`, unique `(workspace_id, lower(name))`
- `entries(id, workspace_id, person_id fk, amount numeric check >0, direction, due_date, status, disputed_amount default 0, note, created_at)`
- `payments(id, workspace_id, entry_id fk, person_id fk, amount check >0, method, paid_at)`
- `promises(id, workspace_id, person_id, promised_for date, check_on date, created_at)`
- `agent_actions(id, workspace_id, person_id, tone, channel, draft jsonb, amount, days_late, headline, reasoning jsonb, status, created_at)`; unique partial index on `(workspace_id, person_id) where status='pending'`
- `replies(id, workspace_id, person_id, text, intent, summary, received_at)`
- `activity(id, workspace_id, kind, text, at)`
- Enums: direction, entry_status, tone, channel, action_status, agent_mode, business_type.

### 3.3 Security
- RLS on **every** table: `using (workspace_id in (select workspace_id from members where user_id = auth.uid()))` and the same `with check`.
- Signup trigger on `auth.users`: insert workspace + member (owner).
- Test with two real accounts before anything else (see 5).

### 3.4 App wiring (me)
| # | Task | Done when |
|---|---|---|
| 1 | `@supabase/ssr` browser + server clients, `proxy.ts` route protection | `/desk` redirects when logged out; `/login` redirects when logged in |
| 2 | Real login, signup, logout (replace mock `signIn`) | Account creates workspace row |
| 3 | Replace `src/store/ledger.ts` mocks with queries behind the same function signatures | Desk, Register, Person show DB data |
| 4 | Server actions + zod: add person, add entry, record payment | Totals update after save; errors shown inline |
| 5 | Quick-add save: fuzzy person match (normalised name), create if new, payment vs udhaar | Typed sentence becomes a real row |
| 6 | Derived numbers: outstanding, days late, health score, ageing buckets, recovered by agent | Desk matches DB |
| 7 | Seed script for demo workspace + "Reset demo" button | Fresh login shows realistic data |

### 3.5 Agent (you + me)
- **Rules first** (works with no LLM): tone by days late. Under 7 polite, 7 to 20 firm, 21+ final. If an entry has `disputed_amount`, draft covers only the undisputed part. If a promise exists with `check_on` in the future, do not draft.
- **LLM polish (optional)**: send only name, amount, tone, days late, language = Roman Urdu. Return one short message. Reject output that contains a different amount or a link. Fall back to the rules template on any error or timeout.
- **Reasoning JSON** shown in "How the agent decided": read ledger, checked history, read reply, decided.
- Routes: `POST /api/agent/draft`, `POST /api/agent/reply` (pasted reply to intent: promise, dispute, paid, unclear + promise date), `GET /api/cron/daily` (Bearer `CRON_SECRET`).
- **Idempotency:** unique pending action per person; re-run updates, never duplicates.
- **Approve flow:** build `https://wa.me/92XXXXXXXXXX?text=<encoded>` (strip leading 0, add 92), open it, mark action `sent`, write `activity`.
- Guardrails: never auto-send; email channel via `mailto:` only (Resend is post-hackathon).

### 3.6 Cut line (drop in this order)
1. Reply auto-parsing, 2. dispute handling, 3. email channel, 4. detailed reasoning, 5. plans beyond static. **Never cut:** auth, register/person, quick-add save, draft then approve then WhatsApp.

---

## 4. Deploy (you + me)
- [ ] Push repo to GitHub (first commit is still pending).
- [ ] Vercel project, import repo, add all five env vars.
- [ ] Deploy the current skeleton **early**, then redeploy after each phase.
- [ ] Vercel Cron: `vercel.json` with `/api/cron/daily` daily; note Vercel's free plan runs cron once per day.
- [ ] Supabase Auth: add the Vercel URL to allowed redirect URLs.

## 5. Test checklist (run before submitting)
- [ ] Private window: sign up, quick-add, Desk updates.
- [ ] Second account sees none of the first account's data (RLS).
- [ ] Run agent twice: no duplicate drafts.
- [ ] Approve opens WhatsApp with the right number and text.
- [ ] Dispute: draft amount excludes disputed part.
- [ ] LLM key removed: app still drafts via rules.
- [ ] 375px and 1280px widths on every route.
- [ ] Keyboard-only run through signup, quick-add, approve.
- [ ] Production build: `npm run build` passes; lint and typecheck clean.

## 6. Submission
- [ ] README: what it is, architecture sketch, env vars, how to run, demo account.
- [ ] 60 to 90 second demo clip: type sentence, agent drafts, approve, WhatsApp opens.
- [ ] Confirm with organisers that the earlier mock-up is fine under "built during the event".
- [ ] Submit by 8 PM Sunday.

## 7. Risks
- RLS mistakes leak data: test with two accounts. 
- LLM rate limits or downtime: rules fallback.
- Deploy surprises: deploy early.
- Time: if behind at 2 PM Sunday, cut from the list in 3.6 and ship auth + register + quick-add + approve.

## 8. Schedule
1. **Sat evening:** UI polish (section 1b), commit, create Supabase project, run schema + RLS + trigger (3.1 to 3.3).
2. **Sun 9 AM to 12:** auth, data layer, forms, quick-add (3.4). First deploy.
3. **Sun 12 to 3 PM:** agent drafts, approve flow, cron (3.5).
4. **Sun 3 to 6 PM:** seed data, empty and error states, test checklist (section 5).
5. **Sun 6 to 8 PM:** README, demo clip, submit.

## 9. What I need from you
1. Supabase project URL + anon key (service_role stays in `.env.local` only, never in chat).
2. Run the SQL I give you in the Supabase SQL editor.
3. A free LLM key (Groq or Gemini), optional.
4. A GitHub repo and Vercel account link.
5. Confirmation of the notepad flip mode (`side`, `top`, or `alternate`).
