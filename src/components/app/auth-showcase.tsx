import Link from "next/link";
import { Logo } from "@/components/app/logo";
import { LedgerIllustration } from "@/components/illustrations/ledger";

const lines = [
  ["Say it the way you say it.", "“Ali ko 500 udhaar, Friday tak.” No forms, no spreadsheets."],
  ["Reminders that sound like you.", "Polite, firm or final, written in natural Roman Urdu."],
  ["You approve. It collects.", "Nothing is sent without your OK. WhatsApp opens ready to go."],
];
const chips = [["Rs 11,500", "recovered this month", "left-0 top-[8%]", "0s"], ["3 drafts", "waiting for your OK", "right-0 top-[38%]", "1.2s"], ["Bilal promised Friday", "check booked Saturday", "left-[4%] bottom-[10%]", "2.4s"]];

export function AuthShowcase() {
  return (
    <aside className="relative hidden overflow-hidden bg-ink text-cream lg:flex lg:flex-col lg:justify-between lg:p-12" aria-hidden="true">
      <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: "repeating-linear-gradient(0deg, #FBF6EA 0 1px, transparent 1px 36px)" }} />
      <div className="absolute -right-24 -top-24 size-72 rounded-full bg-vermilion/30 blur-3xl" />
      <Link href="/" className="relative w-fit"><span className="inline-flex items-center gap-2.5 text-cream"><Logo size={36} /></span></Link>

      <div className="relative">
        <div className="relative h-40">
          {lines.map(([h, s], i) => (
            <div key={h} className="absolute inset-0 opacity-0" style={{ animation: "tz-swap 12s infinite backwards", animationDelay: `${i * 4}s` }}>
              <h2 className="text-4xl font-extrabold leading-[1.06] xl:text-5xl tracking-tight">{h}</h2>
              <p className="mt-3 max-w-md text-lg text-cream/70">{s}</p>
            </div>
          ))}
        </div>
        <div className="relative mx-auto mt-4 max-w-md">
          <LedgerIllustration className="w-full" />
          {chips.map(([a, b, pos, delay]) => (
            <div key={a} className={`tz-float absolute ${pos} bg-cream px-3 py-2 text-ink shadow-[4px_4px_0_0_#D2381F]`} style={{ animationDelay: delay }}>
              <div className="font-mono text-sm font-semibold">{a}</div><div className="text-[11px] text-ink-soft">{b}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="relative font-mono text-xs text-cream/50">Built in 72 hours · Banao Express 2026</p>
    </aside>
  );
}
