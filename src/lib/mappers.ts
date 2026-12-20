/* eslint-disable @typescript-eslint/no-explicit-any */
import { format, parseISO } from "date-fns";
import type { ActivityItem, AgentAction, Entry, Payment, Person, PromiseNote, Reply } from "@/types";

const day = (ts: string) => format(parseISO(ts), "yyyy-MM-dd");

// Database rows (snake_case) to app types (camelCase). Shared by the browser store and the daily cron.
export const toPerson = (r: any): Person => ({ id: r.id, name: r.name, phone: r.phone ?? undefined, email: r.email ?? undefined, note: r.note ?? undefined });
export const toEntry = (r: any): Entry => ({ id: r.id, personId: r.person_id, amount: Number(r.amount), direction: r.direction, dueDate: r.due_date, createdAt: day(r.created_at), status: r.status, disputedAmount: Number(r.disputed_amount) || undefined, note: r.note ?? undefined });
export const toPayment = (r: any): Payment => ({ id: r.id, entryId: r.entry_id, personId: r.person_id, amount: Number(r.amount), paidAt: r.paid_at, method: r.method });
export const toAction = (r: any): AgentAction => ({ id: r.id, personId: r.person_id, tone: r.tone, channel: r.channel, draft: r.draft, amount: Number(r.amount), daysLate: r.days_late, headline: r.headline, reasoning: r.reasoning, status: r.status, source: r.source ?? "rules" });
export const toReply = (r: any): Reply => ({ id: r.id, personId: r.person_id, text: r.text, receivedAt: day(r.received_at), intent: r.intent, summary: r.summary });
export const toActivity = (r: any): ActivityItem => ({ id: r.id, at: day(r.at), kind: r.kind, text: r.text, personId: r.person_id ?? undefined, detail: r.detail ?? undefined, amount: r.amount == null ? undefined : Number(r.amount), chain: r.chain?.length ? r.chain : undefined });
export const toPromise = (r: any): PromiseNote => ({ id: r.id, personId: r.person_id, promisedFor: r.promised_for, checkOn: r.check_on });

export const actionRow = (workspaceId: string, a: AgentAction) => ({ id: a.id, workspace_id: workspaceId, person_id: a.personId, tone: a.tone, channel: a.channel, draft: a.draft, amount: a.amount, days_late: a.daysLate, headline: a.headline, reasoning: a.reasoning, status: a.status, source: a.source ?? "rules" });
