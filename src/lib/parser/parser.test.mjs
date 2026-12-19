// Run: node --experimental-strip-types src/lib/parser/parser.test.mjs
import { parseQuickAdd } from "./index.ts";
const cases = [
  ["Ali ko 500 udhaar, Friday tak", "udhaar", "Ali", 500],
  ["Hamza fees 3000 mil gayi", "payment", "Hamza", 3000],
  ["Tariq ne 300 de diye", "payment", "Tariq", 300],
  ["Ali bhai ne 500 rupees dene hain", "udhaar", "Ali", 500],
  ["Sana ko 2 hazar udhaar", "udhaar", "Sana", 2000],
  ["Bilal ko 1,500 udhaar kal tak", "udhaar", "Bilal", 1500],
];
let fail = 0;
for (const [i, k, n, a] of cases) {
  const r = parseQuickAdd(i);
  const ok = r.ok && r.entry.kind === k && r.entry.person === n && r.entry.amount === a;
  if (!ok) { fail++; console.log("FAIL", i, JSON.stringify(r)); }
}
console.log(fail ? `${fail} failed` : "all passed");
process.exit(fail ? 1 : 0);
