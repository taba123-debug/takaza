import { addDays, format } from "date-fns";
import { parseAmount, parseDue } from "@/lib/parser";
import type { ReplyReading } from "@/types";

/** Offline fallback for reading a customer's reply. Handles common Roman Urdu phrases. */
export function readReplyByRules(text: string, owed: number, today = new Date()): ReplyReading {
  const t = text.toLowerCase();
  const amount = parseAmount(t);
  const known = amount && amount > 0 && amount <= owed ? amount : null;

  if (/(ghalat|galat|nahi banta|nahi bante|zyada|zyadah|wrong|mistake|itna nahi|hisab theek nahi|ye nahi)/.test(t)) {
    return { intent: "dispute", summary: known ? `Says Rs ${known.toLocaleString("en-PK")} is not right.` : "Disagrees with the amount. Check the ledger before the next reminder.", promiseDate: null, disputedAmount: known, paidAmount: null, source: "rules" };
  }
  if (/(kar diya|kar di|bhej diya|bhej di|de diya|de diye|ada kar|transfer|jazzcash|easypaisa|paid|mil gaye|mil gayi)/.test(t)) {
    return { intent: "paid", summary: known ? `Says they paid Rs ${known.toLocaleString("en-PK")}.` : "Says they have paid. Confirm the amount before recording.", promiseDate: null, disputedAmount: null, paidAmount: known, source: "rules" };
  }
  if (/(dunga|dungi|denge|karunga|karungi|karenge|de doon|will pay|pay kar|tak de|tak kar)/.test(t)) {
    const d = parseDue(t) ?? format(addDays(today, 3), "yyyy-MM-dd");
    return { intent: "promise", summary: `Promised to pay by ${d}. The agent will hold reminders until then.`, promiseDate: d, disputedAmount: null, paidAmount: null, source: "rules" };
  }
  return { intent: "other", summary: "Acknowledged. No action needed.", promiseDate: null, disputedAmount: null, paidAmount: null, source: "rules" };
}
