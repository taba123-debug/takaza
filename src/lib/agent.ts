import { draftReminder, toneForDaysLate } from "@/lib/drafts";
import { personSummary } from "@/lib/derive";
import { rs } from "@/lib/money";
import type { AgentAction, Entry, Payment, Person } from "@/types";

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/**
 * Pure rules engine: who needs a reminder, in which tone, for how much, and why.
 * It never sends anything. It only proposes drafts, which a person approves.
 * Shared by the "Run agent now" button and (later) the daily cron route.
 */
export function buildDrafts(input: { people: Person[]; entries: Entry[]; payments: Payment[]; actions: AgentAction[]; newId: () => string; today?: Date }): AgentAction[] {
  const { people, entries, payments, actions, newId } = input;
  const now = (input.today ?? new Date()).getTime();
  const out: AgentAction[] = [];
  for (const p of people) {
    const sum = personSummary(p, entries, payments);
    if (sum.owed <= 0) continue;
    const soonest = Math.min(...sum.openEntries.map((e) => new Date(e.dueDate).getTime()));
    const dueInDays = Math.ceil((soonest - now) / 86400000);
    if (sum.daysLate === 0 && dueInDays > 3) continue; // not due soon enough to bother them
    if (actions.some((a) => a.personId === p.id && a.status === "pending")) continue; // one pending draft per person
    const ask = Math.max(0, sum.owed - sum.disputed); // never chase the part they dispute
    if (ask <= 0) continue;
    const tone = toneForDaysLate(sum.daysLate);
    const first = p.name.split(" ")[0];
    const inDays = Math.max(dueInDays, 0);
    out.push({
      id: newId(), personId: p.id, tone, channel: "whatsapp", amount: ask, daysLate: sum.daysLate,
      headline: sum.disputed ? `Disputes ${rs(sum.disputed)}. Draft covers only the undisputed ${rs(ask)}.` : sum.daysLate ? `${cap(tone)} tone fits how late it is.` : "Due soon. Friendly heads-up.",
      draft: { polite: draftReminder(first, ask, "polite"), firm: draftReminder(first, ask, "firm"), final: draftReminder(first, ask, "final") },
      reasoning: [
        { step: "Read the ledger", detail: `${sum.openEntries.length} open entr${sum.openEntries.length === 1 ? "y" : "ies"}, ${rs(sum.owed)} in total.` },
        { step: "Checked timing", detail: sum.daysLate ? `Oldest due date is ${sum.daysLate} days past.` : `Falls due in ${inDays} day${inDays === 1 ? "" : "s"}.` },
        ...(sum.disputed ? [{ step: "Respected the dispute", detail: `Left out ${rs(sum.disputed)} that they disagree with.` }] : []),
        { step: "Decided", detail: `${cap(tone)} tone, asking for ${rs(ask)}.` },
      ],
      status: "pending",
    });
  }
  return out;
}

/** Plain-language reason for an empty run, so "nothing happened" never looks like "broken". */
export function explainEmptyRun(input: { people: Person[]; entries: Entry[]; payments: Payment[]; actions: AgentAction[] }): string {
  const owing = input.people.map((p) => personSummary(p, input.entries, input.payments)).filter((s) => s.owed > 0);
  if (!owing.length) return "Nobody owes you anything yet. Add an udhaar first, then run the agent.";
  const waiting = owing.filter((s) => input.actions.some((a) => a.personId === s.person.id && a.status === "pending")).length;
  if (waiting === owing.length) return `${waiting} reminder${waiting === 1 ? " is" : "s are"} already waiting for your OK. Approve or skip them first.`;
  return `${owing.length} ${owing.length === 1 ? "person owes" : "people owe"} you, but none is overdue or due within 3 days yet. The agent only chases dues that are close.`;
}
