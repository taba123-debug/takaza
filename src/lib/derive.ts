import { differenceInCalendarDays, parseISO, subDays } from "date-fns";
import type { ActivityItem, Entry, Payment, Person } from "@/types";

const daysBetween = (iso: string) => differenceInCalendarDays(new Date(), parseISO(iso));
export const lateDays = (due: string) => Math.max(0, daysBetween(due));

export function outstanding(e: Entry, payments: Payment[]) {
  const paid = payments.filter((p) => p.entryId === e.id).reduce((s, p) => s + p.amount, 0);
  return Math.max(0, e.amount - paid);
}

export function personSummary(p: Person, entries: Entry[], payments: Payment[]) {
  const es = entries.filter((e) => e.personId === p.id);
  const open = es.filter((e) => outstanding(e, payments) > 0);
  const owed = open.reduce((s, e) => s + outstanding(e, payments), 0);
  const late = Math.max(0, ...open.map((e) => lateDays(e.dueDate)));
  const disputed = open.reduce((s, e) => s + (e.disputedAmount ?? 0), 0);
  return { person: p, owed, daysLate: late, disputed, openEntries: open };
}

export function deskStats(people: Person[], entries: Entry[], payments: Payment[], activity: ActivityItem[]) {
  const sums = people.map((p) => personSummary(p, entries, payments));
  const total = sums.reduce((s, x) => s + x.owed, 0);
  const collected = payments.reduce((s, p) => s + p.amount, 0);
  const buckets = { notDue: 0, d1_7: 0, d8_14: 0, d15_30: 0, d30: 0 };
  for (const e of entries) {
    const o = outstanding(e, payments);
    if (!o) continue;
    const l = lateDays(e.dueDate);
    if (l === 0) buckets.notDue += o; else if (l <= 7) buckets.d1_7 += o; else if (l <= 14) buckets.d8_14 += o; else if (l <= 30) buckets.d15_30 += o; else buckets.d30 += o;
  }
  // "Recovered by agent": payments that arrived after the agent sent that person a reminder.
  const sentAt = (pid: string) => activity.filter((a) => a.personId === pid && (a.kind === "sent" || a.chain?.includes("Sent"))).map((a) => a.at).sort()[0];
  const recovered = payments.reduce((s, p) => { const t = sentAt(p.personId); return t && p.paidAt >= t ? s + p.amount : s; }, 0);
  const weekly = [3, 2, 1, 0].map((w) => {
    const from = subDays(new Date(), (w + 1) * 7), to = subDays(new Date(), w * 7);
    return payments.filter((p) => { const d = parseISO(p.paidAt); return d > from && d <= to; }).reduce((s, p) => s + p.amount, 0);
  });
  const owing = sums.filter((s) => s.owed > 0);
  const health = total + collected === 0 ? 100 : Math.round(100 - Math.min(100, (owing.filter((s) => s.daysLate > 14).reduce((a, s) => a + s.owed, 0) / Math.max(1, total)) * 100));
  return { sums, total, owingCount: owing.length, collected, overdueCount: owing.filter((s) => s.daysLate > 0).length, buckets, recovered, weekly, health };
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
