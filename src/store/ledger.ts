"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addDays, format } from "date-fns";
import { activity as seedActivity, agentActions as seedActions, entries as seedEntries, payments as seedPayments, people as seedPeople, replies as seedReplies, workspace as seedWorkspace } from "@/mocks/data";
import { draftReminder, toneForDaysLate } from "@/lib/drafts";
import { lateDays, outstanding, personSummary } from "@/lib/derive";
import { rs } from "@/lib/money";
import type { ActivityItem, AgentAction, AgentMode, Channel, Entry, ParsedEntry, Payment, Person, Reply, Workspace } from "@/types";

const uid = () => Math.random().toString(36).slice(2, 10);
const ymd = (d = new Date()) => format(d, "yyyy-MM-dd");
const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").trim();

type Result = { ok: true; message: string } | { ok: false; error: string };

interface LedgerState {
  hydrated: boolean;
  user: { email: string } | null;
  workspace: Workspace;
  people: Person[];
  entries: Entry[];
  payments: Payment[];
  actions: AgentAction[];
  replies: Reply[];
  activity: ActivityItem[];
  signIn: (email: string) => void;
  signOut: () => void;
  addPerson: (p: { name: string; phone?: string; email?: string }) => Result;
  addEntry: (e: { personId: string; amount: number; dueDate: string; note?: string }) => Result;
  recordPayment: (personId: string, amount: number, method: Payment["method"]) => Result;
  addFromParsed: (p: ParsedEntry) => Result;
  runAgent: () => number;
  approveAction: (id: string, channel: Channel, text: string) => void;
  skipAction: (id: string) => void;
  setAgentMode: (m: AgentMode) => void;
  setBusinessName: (n: string) => void;
  resetDemo: () => void;
}

const seed = () => ({ workspace: seedWorkspace, people: seedPeople, entries: seedEntries, payments: seedPayments, actions: seedActions, replies: seedReplies, activity: seedActivity });
const log = (kind: ActivityItem["kind"], text: string, extra: Partial<ActivityItem> = {}): ActivityItem => ({ id: uid(), at: ymd(), kind, text, ...extra });

export const useLedger = create<LedgerState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      user: null,
      ...seed(),
      signIn: (email) => set({ user: { email } }),
      signOut: () => set({ user: null }),

      addPerson: ({ name, phone, email }) => {
        const s = get();
        if (!name.trim()) return { ok: false, error: "Name is required" };
        if (s.people.length >= s.workspace.personLimit) return { ok: false, error: "Free plan limit reached" };
        if (s.people.some((p) => norm(p.name) === norm(name))) return { ok: false, error: "That person already exists" };
        set({ people: [...s.people, { id: uid(), name: name.trim(), phone, email }] });
        return { ok: true, message: `${name.trim()} added` };
      },

      addEntry: ({ personId, amount, dueDate, note }) => {
        const s = get();
        const person = s.people.find((p) => p.id === personId);
        if (!person) return { ok: false, error: "Pick a person" };
        if (!(amount > 0)) return { ok: false, error: "Enter an amount above 0" };
        const entry: Entry = { id: uid(), personId, amount, direction: "owed_to_me", dueDate, createdAt: ymd(), status: "open", note };
        set({ entries: [...s.entries, entry], activity: [log("entry", `${person.name} took ${rs(amount)} udhaar`, { personId }), ...s.activity] });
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
        set({ payments: [...s.payments, ...added], activity: [log("payment", `${person.name} paid ${rs(amount)} (${method})`, { personId, amount, chain: ["Paid"] }), ...s.activity] });
        return { ok: true, message: `${rs(amount)} received from ${person.name}` };
      },

      addFromParsed: (p) => {
        const s = get();
        const key = norm(p.person);
        let person = s.people.find((x) => norm(x.name) === key) ?? s.people.find((x) => norm(x.name).split(" ")[0] === key.split(" ")[0]);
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
        const created: AgentAction[] = [];
        for (const p of s.people) {
          const sum = personSummary(p, s.entries, s.payments);
          if (sum.owed <= 0) continue;
          const soonest = Math.min(...sum.openEntries.map((e) => new Date(e.dueDate).getTime()));
          const dueInDays = Math.ceil((soonest - Date.now()) / 86400000);
          if (sum.daysLate === 0 && dueInDays > 3) continue;
          if (s.actions.some((a) => a.personId === p.id && a.status === "pending")) continue;
          const ask = Math.max(0, sum.owed - sum.disputed);
          const tone = toneForDaysLate(sum.daysLate);
          const first = p.name.split(" ")[0];
          created.push({
            id: uid(), personId: p.id, tone, channel: "whatsapp", amount: ask, daysLate: sum.daysLate,
            headline: sum.disputed ? `Disputes ${rs(sum.disputed)}. Draft covers only the undisputed ${rs(ask)}.` : sum.daysLate ? `${tone[0].toUpperCase() + tone.slice(1)} tone fits how late it is.` : "Due soon. Friendly heads-up.",
            draft: { polite: draftReminder(first, ask, "polite"), firm: draftReminder(first, ask, "firm"), final: draftReminder(first, ask, "final") },
            reasoning: [
              { step: "Read the ledger", detail: `${sum.openEntries.length} open entr${sum.openEntries.length === 1 ? "y" : "ies"}, ${rs(sum.owed)} in total.` },
              { step: "Checked timing", detail: sum.daysLate ? `Oldest due date is ${sum.daysLate} days past.` : `Falls due in ${Math.max(dueInDays, 0)} day${Math.max(dueInDays, 0) === 1 ? "" : "s"}.` },
              ...(sum.disputed ? [{ step: "Respected the dispute", detail: `Left out ${rs(sum.disputed)} that they disagree with.` }] : []),
              { step: "Decided", detail: `${tone[0].toUpperCase() + tone.slice(1)} tone, asking for ${rs(ask)}.` },
            ],
            status: "pending",
          });
        }
        if (created.length) set({ actions: [...created, ...s.actions], activity: [...created.map((a) => log("draft", `Drafted a ${a.tone} reminder for ${s.people.find((p) => p.id === a.personId)?.name}`, { personId: a.personId, chain: ["Drafted"] })), ...s.activity] });
        return created.length;
      },

      approveAction: (id, channel, text) => {
        const s = get();
        const a = s.actions.find((x) => x.id === id);
        if (!a) return;
        const name = s.people.find((p) => p.id === a.personId)?.name ?? "";
        set({ actions: s.actions.map((x) => (x.id === id ? { ...x, status: "sent" } : x)), activity: [log("sent", `${a.tone[0].toUpperCase() + a.tone.slice(1)} reminder sent to ${name} (${channel})`, { personId: a.personId, detail: text, chain: ["Drafted", "Sent"] }), ...s.activity] });
      },
      skipAction: (id) => set({ actions: get().actions.map((x) => (x.id === id ? { ...x, status: "dismissed" } : x)) }),
      setAgentMode: (m) => set({ workspace: { ...get().workspace, agentMode: m } }),
      setBusinessName: (n) => set({ workspace: { ...get().workspace, name: n } }),
      resetDemo: () => set({ ...seed() }),
    }),
    {
      name: "takaza-v1",
      skipHydration: true,
      partialize: (s) => ({ user: s.user, workspace: s.workspace, people: s.people, entries: s.entries, payments: s.payments, actions: s.actions, replies: s.replies, activity: s.activity }),
    },
  ),
);

export { lateDays };
