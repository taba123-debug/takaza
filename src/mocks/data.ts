import { addDays, format } from "date-fns";
import type { ActivityItem, AgentAction, Entry, Payment, Person, Reply, Workspace } from "@/types";

const d = (offset: number) => format(addDays(new Date(), offset), "yyyy-MM-dd");

export const workspace: Workspace = {
  name: "Khan General Store",
  businessType: "shop",
  agentMode: "auto_polite",
  plan: "free",
  personLimit: 10,
};

export const people: Person[] = [
  { id: "p1", name: "Tariq Mehmood", phone: "923001234567", email: "tariq@example.com" },
  { id: "p2", name: "Sana Stores", phone: "923011234567" },
  { id: "p3", name: "Nadia Bibi", phone: "923021234567" },
  { id: "p4", name: "Bilal Ahmed", phone: "923031234567" },
  { id: "p5", name: "Hamza Farooq", phone: "923041234567", note: "Tuition student" },
];

export const entries: Entry[] = [
  { id: "e1", personId: "p1", amount: 8500, direction: "owed_to_me", dueDate: d(-24), createdAt: d(-40), status: "disputed", disputedAmount: 3500 },
  { id: "e2", personId: "p2", amount: 7500, direction: "owed_to_me", dueDate: d(-12), createdAt: d(-30), status: "partial" },
  { id: "e3", personId: "p3", amount: 1800, direction: "owed_to_me", dueDate: d(3), createdAt: d(-10), status: "open" },
  { id: "e4", personId: "p4", amount: 6000, direction: "owed_to_me", dueDate: d(-2), createdAt: d(-20), status: "open", note: "Promised by reply" },
  { id: "e5", personId: "p5", amount: 3000, direction: "owed_to_me", dueDate: d(-5), createdAt: d(-15), status: "paid" },
];

export const payments: Payment[] = [
  { id: "pay1", entryId: "e2", personId: "p2", amount: 4500, paidAt: d(-11), method: "jazzcash" },
  { id: "pay2", entryId: "e5", personId: "p5", amount: 3000, paidAt: d(-1), method: "cash" },
];

const msg = (name: string, amt: string, days: number, tone: "polite" | "firm" | "final") => {
  if (tone === "polite") return `${name} sahib, salam. Rs ${amt} ka hisab ${days > 0 ? `${days} din se` : "abhi"} baqi hai. Jab suhoolat ho ada kar dein. Shukriya.`;
  if (tone === "firm") return `${name} sahib, udhaar ka Rs ${amt} ${days} din se baqi hai. Meherbani karke is hafte tak ada kar dein. Shukriya.`;
  return `${name} sahib, Rs ${amt} ki adaigi ab zaroori hai. Aaj ya kal tak ada na hui to hum aglay qadam par ghor karenge.`;
};

export const agentActions: AgentAction[] = [
  {
    id: "a1", personId: "p1", tone: "firm", channel: "whatsapp", amount: 5000, daysLate: 24,
    headline: "Disputes Rs 3,500. Draft covers only the undisputed Rs 5,000.", status: "pending",
    draft: {
      polite: msg("Tariq", "5,000", 24, "polite"),
      firm: "Tariq sahib, udhaar ka Rs 5,000 24 din se baqi hai. Rs 3,500 wali baat hum dekh lete hain. Baqi meherbani karke is hafte tak ada kar dein. Shukriya.",
      final: msg("Tariq", "5,000", 24, "final"),
    },
    reasoning: [
      { step: "Read the ledger", detail: "2 entries, Rs 8,500 in total. Oldest is 24 days old." },
      { step: "Checked history", detail: "Polite 14 days ago and firm 4 days ago. No payment after either." },
      { step: "Read his reply", detail: "He wrote that Rs 3,500 of it is wrong. I will not chase that part." },
      { step: "Decided", detail: "Firm tone. Ask only for the undisputed Rs 5,000." },
    ],
  },
  {
    id: "a2", personId: "p2", tone: "polite", channel: "whatsapp", amount: 3000, daysLate: 12,
    headline: "Paid part last time. Polite reminder for the rest.", status: "pending",
    draft: { polite: msg("Sana", "3,000", 12, "polite"), firm: msg("Sana", "3,000", 12, "firm"), final: msg("Sana", "3,000", 12, "final") },
    reasoning: [
      { step: "Read the ledger", detail: "Rs 7,500 owed, Rs 4,500 already paid." },
      { step: "Checked history", detail: "She paid within a day of the last polite reminder." },
      { step: "Decided", detail: "Polite tone works for her. Ask for the remaining Rs 3,000." },
    ],
  },
  {
    id: "a3", personId: "p3", tone: "polite", channel: "whatsapp", amount: 1800, daysLate: 0,
    headline: "Heads-up one day before it falls due.", status: "pending",
    draft: { polite: "Nadia baji, salam. Rs 1,800 ka hisab Monday ko due hai. Yaad dehani ke liye likha. Shukriya.", firm: msg("Nadia", "1,800", 0, "firm"), final: msg("Nadia", "1,800", 0, "final") },
    reasoning: [
      { step: "Read the ledger", detail: "One entry, Rs 1,800, due in 3 days." },
      { step: "Decided", detail: "Not late yet. A friendly heads-up only." },
    ],
  },
];

export const replies: Reply[] = [
  { id: "r1", personId: "p4", text: "Friday ko de dunga bhai", receivedAt: d(-1), intent: "promise", summary: "Promised Friday. Agent books a check for Saturday." },
  { id: "r2", personId: "p1", text: "3500 wala hisab ghalat hai", receivedAt: d(-7), intent: "dispute", summary: "Disputes Rs 3,500. Held back the firm reminder for that part." },
  { id: "r3", personId: "p2", text: "Easypaisa kar diya 4500", receivedAt: d(-11), intent: "paid", summary: "Paid Rs 4,500. Ledger updated." },
  { id: "r4", personId: "p3", text: "Theek hai", receivedAt: d(-2), intent: "other", summary: "Acknowledged. No action needed." },
];

export const activity: ActivityItem[] = [
  { id: "t1", at: d(0), kind: "draft", personId: "p1", text: "Drafted a firm reminder for Tariq Mehmood", detail: "Tariq sahib, udhaar ka Rs 5,000 24 din se baqi hai. Rs 3,500 wali baat hum dekh lete hain.", chain: ["Drafted"] },
  { id: "t2", at: d(0), kind: "draft", personId: "p2", text: "Drafted a polite reminder for Sana Stores", chain: ["Drafted"] },
  { id: "t3", at: d(-1), kind: "reply", personId: "p4", text: "Bilal Ahmed replied: promised Friday", detail: "“Friday ko de dunga bhai”. Check booked for Saturday.", chain: ["Drafted", "Sent", "Replied"] },
  { id: "t4", at: d(-1), kind: "payment", personId: "p5", amount: 3000, text: "Hamza Farooq paid Rs 3,000 (cash)", chain: ["Drafted", "Sent", "Paid"] },
  { id: "t5", at: d(-4), kind: "sent", personId: "p1", text: "Firm reminder sent to Tariq Mehmood", detail: "Tariq sahib, udhaar kaafi din se baqi hai. Is hafte tak ada kar dein.", chain: ["Drafted", "Sent"] },
  { id: "t6", at: d(-11), kind: "payment", personId: "p2", amount: 4500, text: "Sana Stores paid Rs 4,500 (JazzCash)", chain: ["Drafted", "Sent", "Paid"] },
];
