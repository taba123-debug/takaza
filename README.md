<div align="center">

# Tagaza

### The collections agent for shopkeepers and tutors who are tired of asking for their own money.

**Type one sentence. An AI agent writes the reminder in natural Roman Urdu. You approve. WhatsApp opens, ready to send.**

[Live app](#try-it-in-60-seconds) · [Demo video](#try-it-in-60-seconds) · [How the agent decides](#how-the-agent-thinks) · [Run it locally](#run-it-locally)

</div>

---

## The problem

In Pakistan, small businesses run on **udhaar**: credit given on trust. A shopkeeper, a home tutor, an academy owner: each has a notebook of people who owe them money, and each hates the same chore, the awkward reminder.

- Asking too early damages the relationship. Asking too late means the money is gone.
- Notebook entries get forgotten. Overdue dues get older, and **older debt is harder to recover**.
- Existing accounting apps are built for accountants. They want a form for every entry, and they speak English.
- Generic reminder bots sound robotic and will chase a customer for money they have already disputed.

Tagaza is built for the person standing behind the counter.

## The solution

| Step | What happens |
|---|---|
| **1. Say it** | Type or speak `Ali ko 500 udhaar, kal tak`. Tagaza understands the name, amount, direction and due date. |
| **2. The agent works** | Every morning (or on demand) it finds who is overdue or due soon, and drafts a reminder in Roman Urdu at the right tone. |
| **3. You approve** | Each draft shows **why** the agent chose it. Edit it, then tap send. |
| **4. WhatsApp opens** | The customer's number and the message are filled in. One tap and it's sent. |
| **5. The agent listens** | Paste the customer's reply. The agent reads it as a promise, a dispute or a payment, and changes what it does next. |

> **The agent never sends anything on its own.** It only writes drafts. A human taps send, every time.

## Why this wins

**It solves a real, daily pain, in the user's own language.**
Roman Urdu is how Pakistan actually types. The reminders read like a person wrote them, not like a template.

**It is a real agent, not a text generator.**
It reads the ledger, checks history, respects promises and disputes, escalates tone, avoids nagging, and explains each decision.

**It is safe by design, which is what makes small-business owners trust it.**
- Human approval before every message.
- AI output is checked before it reaches you: the exact amount must be present, and links or stray figures are rejected. On any failure it falls back to a plain template.
- It never chases a disputed amount.
- Every shop's data is isolated by database-level security, tested with two accounts.

**It works without AI too.**
No API key or quota? The rules engine still drafts and the app never breaks. The AI is an upgrade, not a dependency.

**It's a product, not a demo.**
Real accounts, real database, a scheduled daily run, a free tier with limits, and a plan to charge.

## How the agent thinks

The agent is a transparent rules engine with an AI writer on top. Every decision is shown in a **"How the agent decided"** panel on each draft.

```
Read the ledger → check timing → check history → respect disputes & promises → pick a tone → write the message
```

| Rule | Behaviour |
|---|---|
| **Is it close?** | Only chases people who are overdue or due within 3 days. |
| **One draft per person** | Enforced by a database constraint, so running it twice never duplicates. |
| **Promised to pay?** | Holds off until the day after the promised date. If they miss it, the tone rises. |
| **Reminded recently?** | Skips anyone reminded in the last 2 days. No nagging. |
| **Disputed amount?** | Asks only for the undisputed part. |
| **Ignored reminders?** | 2 unanswered reminders raise it to *firm*. 3 raise it to *final*. |
| **Tone by lateness** | Under 7 days polite, 7 to 20 firm, 21+ final. |

A real draft, written by the agent for a tuition centre:

> *"Assalam o Alaikum Sara ji, Noor Tuition Centre ki taraf se fees ka ek chota sa reminder tha. Rs 1,200 ki amount jama karwani thi, jab waqt mile bhej dijiyega."*

**Reading replies.** Paste `Friday ko de dunga bhai` and the agent books a follow-up for Saturday. Paste `3500 wala hisab ghalat hai` and it marks Rs 3,500 as disputed so reminders skip it. Paste `Easypaisa kar diya 4500` and it offers to record the payment. Nothing is saved until you confirm the reading.

**Agent modes.** Choose how free the agent is: ask for everything, auto-prepare polite reminders and review the firm ones, or auto-prepare everything. In every mode, you tap send.

## Architecture

```mermaid
flowchart LR
  U[Owner: phone or laptop] --> N[Next.js app on Vercel]
  N -->|session cookie| S[(Supabase: Postgres + Auth + RLS)]
  N -->|/api/agent/draft, /reply| G[Gemini API]
  C[Vercel Cron, 9 AM PKT] -->|Bearer CRON_SECRET| D[/api/cron/daily/]
  D -->|service role, real shops only| S
  D --> G
  N -->|wa.me link| W[WhatsApp]
```

- **Frontend:** Next.js (App Router) and React, Tailwind, Zustand as a live cache of the shop's data.
- **Backend:** Next.js route handlers. The model key stays on the server.
- **Database and auth:** Supabase Postgres with Row Level Security on every table.
- **AI:** Google Gemini with structured JSON output, a model fallback chain, and output validation.
- **Scheduling:** Vercel Cron. It skips demo workspaces and caps AI calls per run to stay inside the free quota.

## Security

| Concern | How it is handled |
|---|---|
| **Tenant isolation** | Every row carries a `workspace_id`. Row Level Security lets users see and change only their own shop. Tested with two accounts: user B cannot read or write user A's rows, and logged-out requests are denied. |
| **Cross-tenant tricks** | Database triggers reject a row that points at another shop's person. |
| **Privilege escalation** | Users can edit only their shop name, type and agent mode. Plan and limits are not writable from the client. |
| **Secrets** | The service role key and the Gemini key are server-only environment variables and never reach the browser. No secrets are in the repo or its history. |
| **AI misuse** | The draft endpoint requires a signed-in user. Inputs are validated with Zod and capped, and prompts treat user-supplied text as data. |
| **Cron** | Refuses to run without `CRON_SECRET`. Rejects any other caller. |
| **Open redirects** | `?next=` accepts in-app paths only. |

## Try it in 60 seconds

1. Open the live app: **`<add your Vercel link here>`**
2. Click **Try the demo account**. It's a real throwaway account with sample data.
3. In the quick-add bar, type `Ali ko 500 udhaar, kal tak` and press **Write to register**.
4. Open **Agent** and press **Run agent now**. Watch the card go from *"AI is writing…"* to *AI-written*.
5. Open **How the agent decided** to see the reasoning, then edit the message.
6. Open **Replies**, paste `Friday ko de dunga bhai`, and read how it changes what the agent does next.

Demo video: **`<add your video link here>`**

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Zustand · Supabase (Postgres, Auth, RLS) · Google Gemini · Zod · Vercel (hosting and Cron)

## Run it locally

```bash
git clone https://github.com/taba123-debug/takaza.git
cd takaza
npm install
cp .env.example .env      # then fill in the values below
npm run dev
```

**1. Create a Supabase project.** In its SQL Editor, run these files in order:

```
supabase/migrations/001_init.sql        tables, row level security, signup trigger, grants
supabase/migrations/002_agent.sql       AI-written draft marker
supabase/migrations/003_demo_flag.sql   demo workspace flag and column hardening
```

In Authentication, then Providers, then Email, turn off "Confirm email" so new accounts can sign in instantly.

**2. Environment variables** (see `.env.example`):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public publishable key (safe in the browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Used by the daily cron. Never expose it. |
| `LLM_API_KEY` | Free Google AI Studio key for AI drafts. Optional: without it the app uses templates. |
| `LLM_MODEL` | Optional model override. The default has automatic fallbacks. |
| `CRON_SECRET` | Any long random string. Protects `/api/cron/daily`. |

**3. Deploy to Vercel.** Import the repo, add the same variables, deploy. `vercel.json` already schedules the daily run.

**Tests.** The Roman Urdu parser has a test file:

```bash
node --experimental-strip-types src/lib/parser/parser.test.mjs
```

## Project map

```
src/app/(app)/        Desk, Register, Person, Agent, Plans, Settings
src/app/api/agent/    draft, reply, status routes
src/app/api/cron/     daily run for every real shop
src/lib/agent.ts      the rules engine (pure, shared by the button and the cron)
src/lib/ai/           Gemini client, draft safety guard, reply reader, rules fallback
src/lib/parser/       Roman Urdu quick-add parser
src/store/ledger.ts   live cache that syncs to Supabase
supabase/migrations/  full database, rebuildable from scratch
```

## What's next

- Push alerts (WhatsApp Business API or email) when drafts are waiting, so owners don't have to open the app.
- Resend for email reminders, and one-tap payment links (JazzCash, Easypaisa).
- Urdu-script input and voice in more languages.
- Automatic reading of replies arriving through WhatsApp Business.
- Paid **Pro** plan: unlimited people, email sending, and recovery analytics.

---

<div align="center">

Built for shopkeepers, tutors and academy owners. **The agent drafts. You decide.**

</div>
