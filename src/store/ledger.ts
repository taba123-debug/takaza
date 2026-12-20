/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { create } from "zustand";
import { addDays, format } from "date-fns";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { actionRow, toAction, toActivity, toEntry, toPayment, toPerson, toPromise, toReply } from "@/lib/mappers";
import { polishInputFor } from "@/lib/ai/inputs";
import { activity as seedActivity, agentActions as seedActions, entries as seedEntries, payments as seedPayments, people as seedPeople, replies as seedReplies } from "@/mocks/data";
import { buildDrafts } from "@/lib/agent";
import { lateDays, outstanding } from "@/lib/derive";
import { normalizePhone } from "@/lib/channels/whatsapp";
import { rs } from "@/lib/money";
import type { ActivityItem, AgentAction, AgentMode, BusinessType, Channel, Entry, ParsedEntry, Payment, Person, PromiseNote, Reply, ReplyReading, Workspace } from "@/types";

/**
 * Client cache of the signed-in shop's data, kept in sync with Supabase.
 * Reads: load() fetches everything the user's row level security allows (one shop).
 * Writes: applied to the cache instantly, then saved to the database in order.
 * If a save fails the user is told and the cache is reloaded from the database.
 */
const uid = () => crypto.randomUUID();
const ymd = (d = new Date()) => format(d, "yyyy-MM-dd");
const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();
const db = () => createClient();

type Result = { ok: true; message: string } | { ok: false; error: string };
type Saved = PromiseLike<{ error: { message: string; code?: string } | null }>;

const EMPTY_WS: Workspace = { name: "", businessType: "shop", agentMode: "ask_all", plan: "free", personLimit: 10 };
const empty = () => ({ workspaceId: null as string | null, loadedFor: null as string | null, workspace: EMPTY_WS, people: [] as Person[], entries: [] as Entry[], payments: [] as Payment[], actions: [] as AgentAction[], replies: [] as Reply[], activity: [] as ActivityItem[], promises: [] as PromiseNote[], polishing: [] as string[] });

interface LedgerState {
  hydrated: boolean;
  user: { email: string } | null;
  workspaceId: string | null;
  loadedFor: string | null;
  workspace: Workspace;
  people: Person[];
  entries: Entry[];
  payments: Payment[];
  actions: AgentAction[];
  replies: Reply[];
  activity: ActivityItem[];
  promises: PromiseNote[];
  polishing: string[];
  load: (userId: string, email: string) => Promise<void>;
  clear: () => void;
  signOut: () => void;
  addPerson: (p: { name: string; phone?: string; email?: string }) => Result;
  setPersonPhone: (personId: string, phone: string) => Result;
  addEntry: (e: { personId: string; amount: number; dueDate: string; note?: string }) => Result;
  recordPayment: (personId: string, amount: number, method: Payment["method"]) => Result;
  addFromParsed: (p: ParsedEntry) => Result;
  runAgent: () => number;
  polishActions: (ids: string[]) => Promise<void>;
  interpretReply: (personId: string, text: string) => Promise<ReplyReading | null>;
  applyReply: (personId: string, text: string, r: ReplyReading) => string;
  approveAction: (id: string, channel: Channel, text: string) => void;
  skipAction: (id: string) => void;
  setAgentMode: (m: AgentMode) => void;
  setBusinessType: (t: BusinessType) => void;
  setBusinessName: (n: string) => void;
  resetDemo: () => Promise<void>;
}

// Writes run one after another so a person is always saved before the entries that point at them.
let chain: Promise<unknown> = Promise.resolve();
function save(job: () => Saved, onFail: () => void, ignoreCodes: string[] = []) {
  chain = chain.then(async () => {
    const { error } = await job();
    if (error && !(error.code && ignoreCodes.includes(error.code))) {
      toast.error(error.message.includes("limit") ? "Free plan limit reached." : `Couldn't save: ${error.message}`);
      onFail();
    }
  }).catch(() => { toast.error("Couldn't reach the server. Check your connection."); onFail(); });
}

const log = (kind: ActivityItem["kind"], text: string, extra: Partial<ActivityItem> = {}): ActivityItem => ({ id: uid(), at: ymd(), kind, text, ...extra });
const activityRow = (ws: string, a: ActivityItem) => ({ id: a.id, workspace_id: ws, person_id: a.personId ?? null, kind: a.kind, text: a.text, detail: a.detail ?? null, amount: a.amount ?? null, chain: a.chain ?? [] });

export const useLedger = create<LedgerState>()((set, get) => {
  const reload = () => { const u = get().loadedFor; const e = get().user?.email; if (u && e) void get().load(u, e); };
  const record = (item: ActivityItem) => {
    const ws = get().workspaceId; if (!ws) return;
    set({ activity: [item, ...get().activity] });
    save(() => db().from("activity").insert(activityRow(ws, item)), reload);
  };

  return {
    hydrated: false,
    user: null,
    ...empty(),

    load: async (userId, email) => {
      set({ user: { email }, hydrated: false });
      const supabase = db();
      const [ws, pe, en, pa, ac, re, av, pr] = await Promise.all([
        supabase.from("workspaces").select("*").limit(1).maybeSingle(),
        supabase.from("people").select("*").order("created_at"),
        supabase.from("entries").select("*").order("created_at"),
        supabase.from("payments").select("*"),
        supabase.from("agent_actions").select("*").order("created_at", { ascending: false }),
        supabase.from("replies").select("*").order("received_at", { ascending: false }),
        supabase.from("activity").select("*").order("at", { ascending: false }),
        supabase.from("promises").select("*"),
      ]);
      const err = [ws, pe, en, pa, ac, re, av, pr].find((r) => r.error)?.error;
      if (err || !ws.data) { toast.error(err ? `Couldn't load your data: ${err.message}` : "No workspace found for this account."); set({ hydrated: true }); return; }
      set({
        hydrated: true, loadedFor: userId, workspaceId: ws.data.id,
        workspace: { name: ws.data.name, businessType: ws.data.business_type, agentMode: ws.data.agent_mode, plan: ws.data.plan, personLimit: ws.data.person_limit },
        people: (pe.data ?? []).map(toPerson), entries: (en.data ?? []).map(toEntry), payments: (pa.data ?? []).map(toPayment),
        actions: (ac.data ?? []).map(toAction), replies: (re.data ?? []).map(toReply), activity: (av.data ?? []).map(toActivity), promises: (pr.data ?? []).map(toPromise), polishing: [],
      });
    },
    clear: () => set({ ...empty(), user: null, hydrated: true }),
    signOut: () => get().clear(),

    addPerson: ({ name, phone, email }) => {
      const s = get();
      if (!name.trim()) return { ok: false, error: "Name is required" };
      if (s.people.length >= s.workspace.personLimit) return { ok: false, error: "Free plan limit reached" };
      if (s.people.some((p) => norm(p.name) === norm(name))) return { ok: false, error: "That person already exists" };
      const person: Person = { id: uid(), name: name.trim(), phone: phone ? normalizePhone(phone) : undefined, email: email || undefined };
      set({ people: [...s.people, person] });
      save(() => db().from("people").insert({ id: person.id, workspace_id: s.workspaceId, name: person.name, phone: person.phone ?? null, email: person.email ?? null }), reload);
      return { ok: true, message: `${person.name} added` };
    },

    setPersonPhone: (personId, phone) => {
      const n = normalizePhone(phone);
      if (!/^923\d{9}$/.test(n)) return { ok: false, error: "Enter a Pakistani mobile number like 0300 1234567." };
      set({ people: get().people.map((p) => (p.id === personId ? { ...p, phone: n } : p)) });
      save(() => db().from("people").update({ phone: n }).eq("id", personId), reload);
      return { ok: true, message: "Number saved" };
    },

    addEntry: ({ personId, amount, dueDate, note }) => {
      const s = get();
      const person = s.people.find((p) => p.id === personId);
      if (!person) return { ok: false, error: "Pick a person" };
      if (!(amount > 0)) return { ok: false, error: "Enter an amount above 0" };
      const entry: Entry = { id: uid(), personId, amount, direction: "owed_to_me", dueDate, createdAt: ymd(), status: "open", note };
      set({ entries: [...s.entries, entry] });
      save(() => db().from("entries").insert({ id: entry.id, workspace_id: s.workspaceId, person_id: personId, amount, due_date: dueDate, note: note ?? null }), reload);
      record(log("entry", `${person.name} took ${rs(amount)} udhaar`, { personId }));
      return { ok: true, message: `${rs(amount)} added for ${person.name}` };
    },

    recordPayment: (personId, amount, method) => {
      const s = get();
      const person = s.people.find((p) => p.id === personId);
      if (!person) return { ok: false, error: "Pick a person" };
      const open = s.entries.filter((e) => e.personId === personId && outstanding(e, s.payments) > 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      const owed = open.reduce((t, e) => t + outstanding(e, s.payments), 0);
      if (!(amount > 0)) return { ok: false, error: "Enter an amount above 0" };
      if (amount > owed) return { ok: false, error: `${person.name} only owes ${rs(owed)}` };
      let left = amount; const added: Payment[] = [];
      for (const e of open) {
        if (left <= 0) break;
        const take = Math.min(left, outstanding(e, s.payments));
        added.push({ id: uid(), entryId: e.id, personId, amount: take, paidAt: ymd(), method });
        left -= take;
      }
      set({ payments: [...s.payments, ...added] });
      save(() => db().from("payments").insert(added.map((p) => ({ id: p.id, workspace_id: s.workspaceId, entry_id: p.entryId, person_id: personId, amount: p.amount, method: p.method, paid_at: p.paidAt }))), reload);
      record(log("payment", `${person.name} paid ${rs(amount)} (${method})`, { personId, amount, chain: ["Paid"] }));
      return { ok: true, message: `${rs(amount)} received from ${person.name}` };
    },

    addFromParsed: (p) => {
      const key = norm(p.person);
      let person = get().people.find((x) => norm(x.name) === key) ?? get().people.find((x) => norm(x.name).split(" ")[0] === key.split(" ")[0]);
      if (!person) {
        const r = get().addPerson({ name: p.person });
        if (!r.ok) return r;
        person = get().people.find((x) => norm(x.name) === key)!;
      }
      return p.kind === "payment"
        ? get().recordPayment(person.id, p.amount, "cash")
        : get().addEntry({ personId: person.id, amount: p.amount, dueDate: p.dueDate ?? ymd(addDays(new Date(), 7)) });
    },

    runAgent: () => {
      const s = get();
      const created = buildDrafts({ people: s.people, entries: s.entries, payments: s.payments, actions: s.actions, activity: s.activity, promises: s.promises, newId: uid });
      if (!created.length) return 0;
      set({ actions: [...created, ...s.actions] });
      for (const a of created) {
        // The unique "one pending draft per person" index makes a repeat run harmless: 23505 is ignored.
        save(() => db().from("agent_actions").insert(actionRow(s.workspaceId!, a)), reload, ["23505"]);
        record(log("draft", `Drafted a ${a.tone} reminder for ${s.people.find((p) => p.id === a.personId)?.name}`, { personId: a.personId, chain: ["Drafted"] }));
      }
      void get().polishActions(created.map((a) => a.id)); // upgrade the template text with AI in the background
      return created.length;
    },

    // Asks the server to rewrite template drafts as natural Roman Urdu. Any failure keeps the template.
    polishActions: async (ids) => {
      const s = get();
      const items = ids.map((id) => s.actions.find((a) => a.id === id)).filter((a): a is AgentAction => !!a && a.status === "pending" && a.source !== "ai").slice(0, 8).flatMap((a) => {
        const person = s.people.find((p) => p.id === a.personId);
        if (!person) return [];
        const i = polishInputFor(a, { person, business: s.workspace.name || "our shop", businessType: s.workspace.businessType, entries: s.entries, payments: s.payments, activity: s.activity, promises: s.promises });
        return [{ actionId: a.id, ...i, name: i.name }];
      });
      if (!items.length) return;
      set({ polishing: [...s.polishing, ...items.map((i) => i.actionId)] });
      const done = (list: string[]) => set({ polishing: get().polishing.filter((x) => !list.includes(x)) });
      try {
        const res = await fetch("/api/agent/draft", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items: items.map(({ actionId, name, business, businessType, amount, daysLate, remindersSent, lastReminderDaysAgo, promiseMissed, partlyDisputed, chosenTone }) => ({ actionId, name, business, businessType, amount, daysLate, remindersSent, lastReminderDaysAgo, promiseMissed, partlyDisputed, chosenTone })) }) });
        const json = await res.json();
        for (const [id, drafts] of Object.entries(json.results ?? {}) as [string, AgentAction["draft"] | null][]) {
          if (!drafts) continue;
          const cur = get().actions.find((a) => a.id === id);
          if (!cur || cur.status !== "pending") continue;
          const reasoning = [...cur.reasoning, { step: "Wrote the message", detail: "Drafted in natural Roman Urdu by AI. The amount and tone were checked before showing it." }];
          set({ actions: get().actions.map((a) => (a.id === id ? { ...a, draft: drafts, source: "ai", reasoning } : a)) });
          save(() => db().from("agent_actions").update({ draft: drafts, source: "ai", reasoning }).eq("id", id), reload);
        }
      } catch { /* network error: templates stay */ }
      done(items.map((i) => i.actionId));
    },

    // Step 1 of "log a reply": the server reads it and returns an interpretation. Nothing is written yet.
    interpretReply: async (personId, text) => {
      const s = get();
      const person = s.people.find((p) => p.id === personId);
      if (!person) return null;
      const owed = s.entries.filter((e) => e.personId === personId).reduce((t, e) => t + outstanding(e, s.payments), 0);
      try {
        const res = await fetch("/api/agent/reply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, customer: person.name, owed }) });
        if (!res.ok) return null;
        return ((await res.json()).reading as ReplyReading) ?? null;
      } catch { return null; }
    },

    // Step 2, after the owner confirms: save the reply and let it change what the agent does next.
    applyReply: (personId, text, r) => {
      const s = get();
      const person = s.people.find((p) => p.id === personId);
      if (!person || !s.workspaceId) return "";
      const reply: Reply = { id: uid(), personId, text, receivedAt: ymd(), intent: r.intent, summary: r.summary };
      set({ replies: [reply, ...s.replies] });
      save(() => db().from("replies").insert({ id: reply.id, workspace_id: s.workspaceId, person_id: personId, text, intent: r.intent, summary: r.summary }), reload);
      const notes: string[] = [];

      // Any pending reminder is now out of date: the customer has answered.
      const stale = s.actions.filter((a) => a.personId === personId && a.status === "pending" && (r.intent === "promise" || r.intent === "dispute" || r.intent === "paid"));
      if (stale.length) {
        set({ actions: get().actions.map((a) => (stale.some((x) => x.id === a.id) ? { ...a, status: "dismissed" } : a)) });
        for (const a of stale) save(() => db().from("agent_actions").update({ status: "dismissed" }).eq("id", a.id), reload);
        notes.push("held back the pending reminder");
      }
      if (r.intent === "promise" && r.promiseDate) {
        const pr: PromiseNote = { id: uid(), personId, promisedFor: r.promiseDate, checkOn: format(addDays(new Date(r.promiseDate), 1), "yyyy-MM-dd") };
        set({ promises: [...get().promises, pr] });
        save(() => db().from("promises").insert({ id: pr.id, workspace_id: s.workspaceId, person_id: personId, promised_for: pr.promisedFor, check_on: pr.checkOn }), reload);
        notes.push(`booked a check for ${pr.checkOn}`);
      }
      if (r.intent === "dispute" && r.disputedAmount) {
        const open = s.entries.filter((e) => e.personId === personId && outstanding(e, s.payments) > 0).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
        if (open) {
          const amt = Math.min(r.disputedAmount, outstanding(open, s.payments));
          set({ entries: get().entries.map((e) => (e.id === open.id ? { ...e, disputedAmount: amt, status: "disputed" } : e)) });
          save(() => db().from("entries").update({ disputed_amount: amt, status: "disputed" }).eq("id", open.id), reload);
          notes.push(`marked ${rs(amt)} as disputed, so reminders skip it`);
        }
      }
      const kindText = { promise: "promised to pay", dispute: "disputed an amount", paid: "says they paid", other: "replied" }[r.intent];
      record(log("reply", `${person.name} ${kindText}`, { personId, detail: `\u201c${text}\u201d. ${r.summary}`, chain: ["Drafted", "Sent", "Replied"] }));
      return notes.length ? `Saved. The agent ${notes.join(" and ")}.` : "Saved.";
    },

    approveAction: (id, channel, text) => {
      const s = get();
      const a = s.actions.find((x) => x.id === id);
      if (!a) return;
      const name = s.people.find((p) => p.id === a.personId)?.name ?? "";
      set({ actions: s.actions.map((x) => (x.id === id ? { ...x, status: "sent", channel } : x)) });
      save(() => db().from("agent_actions").update({ status: "sent", channel }).eq("id", id), reload);
      record(log("sent", `${a.tone[0].toUpperCase() + a.tone.slice(1)} reminder sent to ${name} (${channel})`, { personId: a.personId, detail: text, chain: ["Drafted", "Sent"] }));
    },
    skipAction: (id) => {
      set({ actions: get().actions.map((x) => (x.id === id ? { ...x, status: "dismissed" } : x)) });
      save(() => db().from("agent_actions").update({ status: "dismissed" }).eq("id", id), reload);
    },

    setAgentMode: (m) => {
      set({ workspace: { ...get().workspace, agentMode: m } });
      save(() => db().from("workspaces").update({ agent_mode: m }).eq("id", get().workspaceId!), reload);
    },
    setBusinessType: (t) => {
      set({ workspace: { ...get().workspace, businessType: t } });
      save(() => db().from("workspaces").update({ business_type: t }).eq("id", get().workspaceId!), reload);
    },
    setBusinessName: (n) => {
      set({ workspace: { ...get().workspace, name: n } });
      save(() => db().from("workspaces").update({ name: n }).eq("id", get().workspaceId!), reload);
    },

    // Wipes this shop's rows and loads the sample shop. The Settings button only shows on demo accounts.
    resetDemo: async () => {
      const ws = get().workspaceId; if (!ws) return;
      const supabase = db();
      await chain; // let pending saves finish first
      await supabase.from("people").delete().eq("workspace_id", ws); // entries, payments, drafts, replies cascade
      await supabase.from("activity").delete().eq("workspace_id", ws);
      const ids = new Map<string, string>();
      const id = (old: string) => { if (!ids.has(old)) ids.set(old, uid()); return ids.get(old)!; };
      const ins = async (table: string, rows: any[]) => { const { error } = await supabase.from(table).insert(rows); if (error) throw new Error(`${table}: ${error.message}`); };
      try {
        await ins("people", seedPeople.map((p) => ({ id: id(p.id), workspace_id: ws, name: p.name, phone: p.phone ?? null, email: p.email ?? null, note: p.note ?? null })));
        await ins("entries", seedEntries.map((e) => ({ id: id(e.id), workspace_id: ws, person_id: id(e.personId), amount: e.amount, direction: e.direction, due_date: e.dueDate, status: e.status, disputed_amount: e.disputedAmount ?? 0, note: e.note ?? null, created_at: e.createdAt })));
        await ins("payments", seedPayments.map((p) => ({ id: id(p.id), workspace_id: ws, entry_id: id(p.entryId), person_id: id(p.personId), amount: p.amount, method: p.method, paid_at: p.paidAt })));
        await ins("agent_actions", seedActions.map((a) => ({ id: id(a.id), workspace_id: ws, person_id: id(a.personId), tone: a.tone, channel: a.channel, draft: a.draft, amount: a.amount, days_late: a.daysLate, headline: a.headline, reasoning: a.reasoning, status: a.status })));
        await ins("replies", seedReplies.map((r) => ({ id: id(r.id), workspace_id: ws, person_id: id(r.personId), text: r.text, intent: r.intent, summary: r.summary, received_at: r.receivedAt })));
        await ins("activity", seedActivity.map((a) => ({ id: id(a.id), workspace_id: ws, person_id: a.personId ? id(a.personId) : null, kind: a.kind, text: a.text, detail: a.detail ?? null, amount: a.amount ?? null, chain: a.chain ?? [], at: a.at })));
      } catch (e) { toast.error(`Couldn't load demo data: ${(e as Error).message}`); }
      const u = get().loadedFor, em = get().user?.email;
      if (u && em) await get().load(u, em);
    },
  };
});

export { lateDays };
