import { format } from "date-fns";
import { personSummary } from "@/lib/derive";
import { reminderHistory } from "@/lib/agent";
import type { ActivityItem, AgentAction, Entry, Payment, Person, PromiseNote, Tone } from "@/types";

/** Facts sent to the model about one reminder. No phone numbers, emails or notes are ever included. */
export interface PolishInput {
  name: string;
  business: string;
  businessType: string;
  amount: number;
  daysLate: number;
  remindersSent: number;
  lastReminderDaysAgo: number | null;
  promiseMissed: boolean;
  partlyDisputed: boolean;
  chosenTone: Tone;
}

export function polishInputFor(a: AgentAction, ctx: { person: Person; business: string; businessType: string; entries: Entry[]; payments: Payment[]; activity: ActivityItem[]; promises: PromiseNote[]; today?: Date }): PolishInput {
  const today = ctx.today ?? new Date();
  const t = format(today, "yyyy-MM-dd");
  const hist = reminderHistory(ctx.person.id, ctx.activity, today);
  const sum = personSummary(ctx.person, ctx.entries, ctx.payments);
  return {
    name: ctx.person.name, business: ctx.business, businessType: ctx.businessType, amount: a.amount, daysLate: a.daysLate,
    remindersSent: hist.count, lastReminderDaysAgo: hist.lastDaysAgo,
    promiseMissed: ctx.promises.some((x) => x.personId === ctx.person.id && x.promisedFor < t && x.checkOn < t),
    partlyDisputed: sum.disputed > 0, chosenTone: a.tone,
  };
}
