import { rs } from "@/lib/money";

/**
 * Safety net for model output. A draft is accepted only if it states the exact amount,
 * contains no links or contact details, invents no other money figures, and is a sensible length.
 */
export function validDraft(text: unknown, amount: number): text is string {
  if (typeof text !== "string") return false;
  const t = text.trim();
  if (t.length < 20 || t.length > 420) return false;
  if (/https?:\/\/|www\.|@\w+\.\w+|\bwa\.me\b/i.test(t)) return false;
  const plain = String(Math.round(amount));
  const withCommas = rs(amount).replace("Rs ", "");
  const compact = t.replace(/\s/g, "");
  if (!compact.includes(plain) && !compact.includes(withCommas)) return false;
  for (const m of t.matchAll(/\d[\d,]*/g)) {
    const n = Number(m[0].replace(/,/g, ""));
    if (n >= 100 && n !== Math.round(amount)) return false; // a different amount or phone number
  }
  return true;
}
