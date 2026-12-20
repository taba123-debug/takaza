/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { create } from "zustand";
import { addDays, format, parseISO } from "date-fns";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { activity as seedActivity, agentActions as seedActions, entries as seedEntries, payments as seedPayments, people as seedPeople, replies as seedReplies } from "@/mocks/data";
import { buildDrafts } from "@/lib/agent";
import { lateDays, outstanding } from "@/lib/derive";
import { normalizePhone } from "@/lib/channels/whatsapp";
import { rs } from "@/lib/money";
import type { ActivityItem, AgentAction, AgentMode, BusinessType, Channel, Entry, ParsedEntry, Payment, Person, Reply, Workspace } from "@/types";

/**
 * Client cache of the signed-in shop's data, kept in sync with Supabase.
 * Reads: load() fetches everything the user's row level security allows (one shop).
 * Writes: applied to the cache instantly, then saved to the database in order.
 * If a save fails the user is told and the cache is reloaded from the database.
 */
const uid = () => crypto.randomUUID();
const ymd = (d = new Date()) => format(d, "yyyy-MM-dd");
const day = (ts: string) => format(parseISO(ts), "yyyy-MM-dd");
const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();
const db = () => createClient();

type Result = { ok: true; message: string } | { ok: false; error: string };
type Saved = PromiseLike<{ error: { message: string; code?: string } | null }>;

const EMPTY_WS: Workspace = { name: "", businessType: "shop", agentMode: "ask_all", plan: "free", personLimit: 10 };
const empty = () => ({ workspaceId: null as string | null, loadedFor: null as string | null, workspace: EMPTY_WS, people: [] as Person[], entries: [] as Entry[], payments: [] as Payment[], actions: [] as AgentAction[], replies: [] as Reply[], activity: [] as ActivityItem[] });

const toPerson = (r: any): Person => ({ id: r.id, name: r.name, phone: r.phone ?? undefined, email: r.email ?? undefined, note: r.note ?? undefined });
const toEntry = (r: any): Entry => ({ id: r.id, personId: r.person_id, amount: Number(r.amount), direction: r.direction, dueDate: r.due_date, createdAt: day(r.created_at), status: r.status, disputedAmount: Number(r.disputed_amount) || undefined, note: r.note ?? undefined });
const toPayment = (r: any): Payment => ({ id: r.id, entryId: r.entry_id, personId: r.person_id, amount: Number(r.amount), paidAt: r.paid_at, method: r.method });
const toAction = (r: any): AgentAction => ({ id: r.id, personId: r.person_id, tone: r.tone, channel: r.channel, draft: r.draft, amount: Number(r.amount), daysLate: r.days_late, headline: r.headline, reasoning: r.reasoning, status: r.status });
const toReply = (r: any): Reply => ({ id: r.id, personId: r.person_id, text: r.text, receivedAt: day(r.received_at), intent: r.intent, summary: r.summary });
const toActivity = (r: any): ActivityItem => ({ id: r.id, at: day(r.at), kind: r.kind, text: r.text, personId: r.person_id ?? undefined, detail: r.detail ?? undefined, amount: r.amount == null ? undefined : Number(r.amount), chain: r.chain?.length ? r.chain : undefined });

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
  load: (userId: string, email: string) => Promise<void>;
  clear: () => void;
  signOut: () => void;
  addPerson: (p: { name: string; phone?: string; email?: string }) => Result;
  setPersonPhone: (personId: string, phone: string) => Result;
  addEntry: (e: { personId: string; amount: number; dueDate: string; note?: string }) => Result;
  recordPayment: (personId: string, amount: number, method: Payment["method"]) => Result;
  addFromParsed: (p: ParsedEntry) => Result;
  runAgent: () => number;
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
      const [ws, pe, en, pa, ac, re, av] = await Promise.all([
        supabase.from("workspaces").select("*").limit(1).maybeSingle(),
        supabase.from("people").select("*").order("created_at"),
        supabase.from("entries").select("*").order("created_at"),
        supabase.from("payments").select("*"),
        supabase.from("agent_actions").select("*").order("created_at", { ascending: false }),
        supabase.from("replies").select("*").order("received_at", { ascending: false }),
        supabase.from("activity").select("*").order("at", { ascending: false }),
      ]);
      const err = [ws, pe, en, pa, ac, re, av].find((r) => r.error)?.error;
      if (err || !ws.data) { toast.error(err ? `Couldn't load your data: ${err.message}` : "No workspace found for this account."); set({ hydrated: true }); return; }
      set({
        hydrated: true, loadedFor: userId, workspaceId: ws.data.id,
        workspace: { name: ws.data.name, businessType: ws.data.business_type, agentMode: ws.data.agent_mode, plan: ws.data.plan, personLimit: ws.data.person_limit },
        people: (pe.data ?? []).map(toPerson), entries: (en.data ?? []).map(toEntry), payments: (pa.data ?? []).map(toPayment),
        actions: (ac.data ?? []).map(toAction), replies: (re.data ?? []).map(toReply), activity: (av.data ?? []).map(toActivity),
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
      const created = buildDrafts({ people: s.people, entries: s.entries, payments: s.payments, actions: s.actions, newId: uid });
      if (!created.length) return 0;
      set({ actions: [...created, ...s.actions] });
      for (const a of created) {
        // The unique "one pending draft per person" index makes a repeat run harmless: 23505 is ignored.
        save(() => db().from("agent_actions").insert({ id: a.id, workspace_id: s.workspaceId, person_id: a.personId, tone: a.tone, channel: a.channel, draft: a.draft, amount: a.amount, days_late: a.daysLate, headline: a.headline, reasoning: a.reasoning, status: a.status }), reload, ["23505"]);
        record(log("draft", `Drafted a ${a.tone} reminder for ${s.people.find((p) => p.id === a.personId)?.name}`, { personId: a.personId, chain: ["Drafted"] }));
      }
      return created.length;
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
