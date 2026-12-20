import { z } from "zod";

export type Direction = "owed_to_me" | "i_owe";
export type EntryStatus = "open" | "partial" | "paid" | "disputed";
export type Tone = "polite" | "firm" | "final";
export type Channel = "whatsapp" | "email";
export type ActionStatus = "pending" | "approved" | "sent" | "dismissed";
export type AgentMode = "ask_all" | "auto_polite" | "auto_all";
export type BusinessType = "shop" | "tutor" | "academy" | "other";

export interface Person {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  note?: string;
}

export interface Entry {
  id: string;
  personId: string;
  amount: number;
  direction: Direction;
  dueDate: string; // ISO yyyy-mm-dd
  createdAt: string;
  status: EntryStatus;
  disputedAmount?: number;
  note?: string;
}

export interface Payment {
  id: string;
  entryId: string;
  personId: string;
  amount: number;
  paidAt: string;
  method: "cash" | "jazzcash" | "easypaisa" | "bank";
}

export interface AgentAction {
  id: string;
  personId: string;
  tone: Tone;
  channel: Channel;
  draft: Record<Tone, string>;
  amount: number;
  daysLate: number;
  headline: string;
  reasoning: { step: string; detail: string }[];
  status: ActionStatus;
  /** "ai" when a language model wrote the draft, "rules" for the built-in template. */
  source?: "rules" | "ai";
}

/** A customer's promise to pay. The agent holds off until checkOn. */
export interface PromiseNote {
  id: string;
  personId: string;
  promisedFor: string; // yyyy-mm-dd the customer said they would pay
  checkOn: string; // yyyy-mm-dd the agent looks again
}

export interface ReplyReading {
  intent: Reply["intent"];
  summary: string;
  promiseDate: string | null;
  disputedAmount: number | null;
  paidAmount: number | null;
  source: "ai" | "rules";
}

export interface Reply {
  id: string;
  personId: string;
  text: string;
  receivedAt: string;
  intent: "promise" | "dispute" | "paid" | "other";
  summary: string;
}

export interface ActivityItem {
  id: string;
  at: string;
  text: string;
  kind: "draft" | "sent" | "reply" | "payment" | "entry";
  personId?: string;
  detail?: string; // e.g. the exact message that was sent
  amount?: number; // payment amount, for "recovered" totals
  chain?: string[]; // outcome chain: Drafted, Sent, Replied, Paid
}

export interface Workspace {
  name: string;
  businessType: BusinessType;
  agentMode: AgentMode;
  plan: "free" | "pro";
  personLimit: number;
}

export const parsedEntrySchema = z.object({
  kind: z.enum(["udhaar", "payment"]),
  person: z.string().min(1),
  amount: z.number().positive(),
  dueDate: z.string().nullable(),
});
export type ParsedEntry = z.infer<typeof parsedEntrySchema>;
