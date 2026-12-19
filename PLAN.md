# Takaza: end-to-end plan

Deadline: **Sun 20 Dec 2026, 10 PM PKT** (Banao Express). Judges must open the app from a link. Aim to stop coding by 6 PM.

## 1. Product in one line
Record udhaar by typing a sentence; an agent drafts Roman Urdu reminders; the owner approves; WhatsApp opens prefilled.

## 2. Architecture
```
Browser (Next.js UI, already built)
  -> Next.js server (Vercel): server components, route handlers
       /api/parse         text -> {kind, person, amount, dueDate}  (rules parser, LLM fallback)
       /api/entries       create person/entry/payment
       /api/agent/draft   draft reminder per tone (LLM, rules fallback)
       /api/agent/reply   pasted reply -> intent + promise date
       /api/cron/daily    scan overdue -> insert agent_actions (Bearer CRON_SECRET)
  -> Supabase: Postgres + Auth + RLS (every row has workspace_id)
  -> Free LLM (Groq or Gemini key, server-side only)
  -> Channels: wa.me link, mailto link (Resend later)
```
Rule: the LLM never acts alone. It only writes drafts into `agent_actions` with status `pending`.

## 3. Ownership
- **You:** Supabase project, schema, RLS, auth config, agent/cron logic, env vars.
- **Claude:** forms, wiring UI to the data layer, parser, prompts, polish, deploy checklist.
- **Contract:** `src/server/ledger.ts` signatures + `src/types/index.ts`. Swap bodies, keep signatures.

## 4. Data model (Supabase)
- workspaces(id, name, business_type, agent_mode, plan, person_limit)
- members(workspace_id, user_id)
- people(id, workspace_id, name, phone, email, note)
- entries(id, workspace_id, person_id, amount, direction, due_date, status, disputed_amount, note, created_at)
- payments(id, workspace_id, entry_id, person_id, amount, method, paid_at)
- promises(id, workspace_id, person_id, promised_for, check_on)
- agent_actions(id, workspace_id, person_id, tone, channel, draft jsonb, amount, days_late, headline, reasoning jsonb, status, created_at)
- replies(id, workspace_id, person_id, text, intent, summary, received_at)
- activity(id, workspace_id, kind, text, at)
RLS on all: `workspace_id in (select workspace_id from members where user_id = auth.uid())`.
New user trigger: create workspace + member row.

## 5. Phases (timeboxed)
| # | Phase | Owner | Time | Done when |
|---|---|---|---|---|
| 0 | Commit repo, push, deploy skeleton to Vercel | Both | 0.5h | Public URL loads landing page |
| 1 | Supabase schema + RLS + auth trigger + seed SQL | You | 2h | Signup creates workspace; two users cannot see each other's rows |
| 2 | Supabase client, middleware (route protection), real login/signup | Claude | 1.5h | Log in -> /desk; logged out -> /login |
| 3 | Replace mocks in `server/ledger.ts` with queries | Claude | 1.5h | Desk/Register/Person show DB data |
| 4 | Forms: add person, add entry, record payment (server actions + zod) | Claude | 2h | Totals update after saving |
| 5 | Quick-add saves to DB (match person fuzzy, create if new) | Claude | 1h | Typed sentence becomes a real entry |
| 6 | Agent draft: rules templates by days-late + LLM polish, store reasoning | You + Claude | 3h | "Run agent now" fills Needs-your-OK |
| 7 | Daily cron + idempotency + manual run button | You | 1h | No duplicate pending actions on re-run |
| 8 | Approve flow: mark sent, log activity, promise booking from replies | Claude | 2h | Send -> activity log entry |
| 9 | Seed demo workspace, empty/error states, mobile pass | Claude | 2h | Fresh login shows realistic data |
| 10 | README, demo clip, private-window test, submit | Both | 2h | Submitted before 10 PM with buffer |

## 6. Cut line (drop in this order)
1. Replies tab auto-parsing, 2. dispute handling, 3. email channel, 4. detailed reasoning, 5. Plans beyond static.
Never cut: auth, Register/Person, Quick-add save, draft -> approve -> WhatsApp.

## 7. Env vars (Vercel + .env.local)
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server only), LLM_API_KEY (server only), CRON_SECRET.

## 8. Test checklist before submit
- Private window: signup, add entry via Quick-add, see Desk update.
- Second account sees none of the first account's data.
- Run agent twice: no duplicates.
- Approve opens WhatsApp with correct number and text.
- LLM key removed: app still works via rules fallback.
- 375px and 1280px widths.

## 9. Risks
- RLS mistakes leak data -> test with two accounts.
- LLM rate limits -> rules fallback.
- Deploy surprises -> deploy early, redeploy after every phase.
- "Built during the event" rule -> confirm with organizers that the earlier mock-up is acceptable.
