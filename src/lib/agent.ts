import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { draftReminder, toneForDaysLate } from "@/lib/drafts";
import { personSummary } from "@/lib/derive";
import { rs } from "@/lib/money";
import type { ActivityItem, AgentAction, Entry, Payment, Person, PromiseNote, Tone } from "@/types";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const ymd = (d: Date) => format(d, "yyyy-MM-dd");
const ORDER: Tone[] = ["polite", "firm", "final"];
const atLeast = (a: Tone, b: Tone): Tone => (ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b);

/** Days since this person was last sent a reminder, how many in the last 30 days. */
export function reminderHistory(personId: string, activity: ActivityItem[], today: Date) {
  const sent = activity.filter((a) => a.personId === personId && a.kind === "sent").map((a) => a.at).sort().reverse();
  const recent = sent.filter((d) => differenceInCalendarDays(today, parseISO(d)) <= 30);
  return { count: recent.length, lastDaysAgo: sent.length ? differenceInCalendarDays(today, parseISO(sent[0])) : null };
}

export interface AgentInput {
  people: Person[];
  entries: Entry[];
  payments: Payment[];
  actions: AgentAction[];
  activity: ActivityItem[];
  promises: PromiseNote[];
  newId: () => string;
  today?: Date;
}

/**
 * Pure rules engine: who needs a reminder, in which tone, for how much, and why.
 * It never sends anything. It only proposes drafts, which a person approves.
 * Shared by the "Run agent now" button and the daily cron route.
 *
 * Rules, in order:
 *  1. Skip people who owe nothing, or whose dues are not close (due in more than 3 days).
 *  2. Skip people who already have a pending draft (one per person).
 *  3. Skip people who made a promise that has not come due yet.
 *  4. Skip people reminded in the last 2 days (do not nag).
 *  5. Ask only for the undisputed part.
 *  6. Pick the tone from lateness, then escalate for ignored reminders or a broken promise.
 */
export function buildDrafts(input: AgentInput): AgentAction[] {
  const { people, entries, payments, actions, activity, promises, newId } = input;
  const today = input.today ?? new Date();
  const todayStr = ymd(today);
  const out: AgentAction[] = [];

  for (const p of people) {
    const sum = personSummary(p, entries, payments);
    if (sum.owed <= 0) continue;
    const soonest = Math.min(...sum.openEntries.map((e) => new Date(e.dueDate).getTime()));
    const dueInDays = Math.ceil((soonest - today.getTime()) / 86400000);
    if (sum.daysLate === 0 && dueInDays > 3) continue;
    if (actions.some((a) => a.personId === p.id && a.status === "pending")) continue;

    const mine = promises.filter((x) => x.personId === p.id);
    if (mine.some((x) => x.checkOn >= todayStr)) continue; // waiting on their promise
    const missed = mine.filter((x) => x.checkOn < todayStr && x.promisedFor < todayStr).sort((a, b) => b.promisedFor.localeCompare(a.promisedFor))[0];

    const hist = reminderHistory(p.id, activity, today);
    if (hist.lastDaysAgo !== null && hist.lastDaysAgo <= 2) continue; // reminded very recently

    const ask = Math.max(0, sum.owed - sum.disputed);
    if (ask <= 0) continue;

    let tone = toneForDaysLate(sum.daysLate);
    const why: string[] = [];
    if (hist.count >= 3) { tone = atLeast(tone, "final"); why.push(`${hist.count} reminders in 30 days with no payment`); }
    else if (hist.count >= 2) { tone = atLeast(tone, "firm"); why.push(`${hist.count} earlier reminders went unanswered`); }
    if (missed) { tone = atLeast(tone, "firm"); why.push(`promised ${missed.promisedFor} but did not pay`); }

    const first = p.name.split(" ")[0];
    const inDays = Math.max(dueInDays, 0);
    out.push({
      id: newId(), personId: p.id, tone, channel: "whatsapp", amount: ask, daysLate: sum.daysLate, source: "rules",
      headline: sum.disputed
        ? `Disputes ${rs(sum.disputed)}. Draft covers only the undisputed ${rs(ask)}.`
        : missed ? `Promised ${missed.promisedFor} but has not paid.`
        : sum.daysLate ? `${cap(tone)} tone fits how late it is.` : "Due soon. Friendly heads-up.",
      draft: { polite: draftReminder(first, ask, "polite"), firm: draftReminder(first, ask, "firm"), final: draftReminder(first, ask, "final") },
      reasoning: [
        { step: "Read the ledger", detail: `${sum.openEntries.length} open entr${sum.openEntries.length === 1 ? "y" : "ies"}, ${rs(sum.owed)} in total.` },
        { step: "Checked timing", detail: sum.daysLate ? `Oldest due date is ${sum.daysLate} days past.` : `Falls due in ${inDays} day${inDays === 1 ? "" : "s"}.` },
        { step: "Checked history", detail: hist.count ? `Reminded ${hist.count} time${hist.count === 1 ? "" : "s"} in 30 days, last ${hist.lastDaysAgo} days ago.${missed ? ` Promised ${missed.promisedFor} and missed it.` : ""}` : "No reminder sent before." },
        ...(sum.disputed ? [{ step: "Respected the dispute", detail: `Left out ${rs(sum.disputed)} that they disagree with.` }] : []),
        { step: "Decided", detail: `${cap(tone)} tone, asking for ${rs(ask)}.${why.length ? ` Raised because ${why.join(" and ")}.` : ""}` },
      ],
      status: "pending",
    });
  }
  return out;
}

/** Plain-language reason for an empty run, so "nothing happened" never looks like "broken". */
export function explainEmptyRun(input: { people: Person[]; entries: Entry[]; payments: Payment[]; actions: AgentAction[]; activity?: ActivityItem[]; promises?: PromiseNote[] }): string {
  const today = new Date();
  const owing = input.people.map((p) => personSummary(p, input.entries, input.payments)).filter((s) => s.owed > 0);
  if (!owing.length) return "Nobody owes you anything yet. Add an udhaar first, then run the agent.";
  const id = (s: (typeof owing)[number]) => s.person.id;
  const waiting = owing.filter((s) => input.actions.some((a) => a.personId === id(s) && a.status === "pending")).length;
  const promised = owing.filter((s) => (input.promises ?? []).some((x) => x.personId === id(s) && x.checkOn >= ymd(today))).length;
  const recent = owing.filter((s) => { const h = reminderHistory(id(s), input.activity ?? [], today); return h.lastDaysAgo !== null && h.lastDaysAgo <= 2; }).length;
  const parts: string[] = [];
  if (waiting) parts.push(`${waiting} already ${waiting === 1 ? "has a draft" : "have drafts"} waiting for your OK`);
  if (promised) parts.push(`${promised} made a promise the agent is waiting on`);
  if (recent) parts.push(`${recent} ${recent === 1 ? "was" : "were"} reminded in the last 2 days`);
  if (parts.length) return `Nothing new to draft: ${parts.join(", ")}.`;
  return `${owing.length} ${owing.length === 1 ? "person owes" : "people owe"} you, but none is overdue or due within 3 days yet. The agent only chases dues that are close.`;
}
