import type { ParsedEntry } from "@/types";
import { addDays, format } from "date-fns";

const WORD_NUM: Record<string, number> = { sau: 100, hazar: 1000, hazaar: 1000, lakh: 100000, lac: 100000, k: 1000 };
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const HONORIFICS = new Set(["bhai", "baji", "sahab", "sahib", "bibi", "ji", "uncle", "aunty", "sir", "madam"]);

export function parseAmount(text: string): number | null {
  const m = text.toLowerCase().match(/(\d[\d,]*(?:\.\d+)?)\s*(k|hazar|hazaar|sau|lakh|lac)?/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, ""));
  return m[2] ? n * WORD_NUM[m[2]] : n;
}

export function parseDue(text: string): string | null {
  const t = text.toLowerCase();
  const now = new Date();
  if (/\b(aaj|today)\b/.test(t)) return format(now, "yyyy-MM-dd");
  if (/\b(kal|tomorrow)\b/.test(t)) return format(addDays(now, 1), "yyyy-MM-dd");
  const rel = t.match(/(\d+)\s*din\s*(?:me|mein|baad)/);
  if (rel) return format(addDays(now, parseInt(rel[1], 10)), "yyyy-MM-dd");
  for (let i = 0; i < 7; i++) {
    if (t.includes(DAYS[i])) {
      const diff = (i - now.getDay() + 7) % 7 || 7;
      return format(addDays(now, diff), "yyyy-MM-dd");
    }
  }
  return null;
}

function parseName(text: string): string | null {
  const m = text.match(/^\s*([A-Za-z][A-Za-z ]*?)\s+(?:ko|ne|se|ka|ki)\b/i);
  const raw = m ? m[1] : text.trim().split(/\s+/)[0];
  const words = raw.split(/\s+/).filter((w) => !HONORIFICS.has(w.toLowerCase()));
  if (!words.length) return null;
  return words.map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

export type ParseResult = { ok: true; entry: ParsedEntry } | { ok: false; reason: string };

export function parseQuickAdd(input: string): ParseResult {
  const text = input.trim();
  if (!text) return { ok: false, reason: "Type something first." };
  const amount = parseAmount(text);
  if (!amount) return { ok: false, reason: `No amount found in “${text}”. How much was it?` };
  const person = parseName(text);
  if (!person) return { ok: false, reason: "Who is this about?" };
  const lower = text.toLowerCase();
  const isPayment = /(mil gayi|mil gaye|de diye|de diya|diye|wapas|paid|received|ada kar)/.test(lower);
  return { ok: true, entry: { kind: isPayment ? "payment" : "udhaar", person, amount, dueDate: isPayment ? null : parseDue(text) } };
}
