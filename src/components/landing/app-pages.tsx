"use client";
import { useCountUp } from "./use-count-up";
import { Check } from "lucide-react";

const tag = "font-mono text-xs text-ink-soft";

const people = [
  { init: "TM", name: "Tariq Mehmood", chips: ["Disputes Rs 3,500", "24 days late"], amt: "8,500", tint: "bg-warn" },
  { init: "SS", name: "Sana Stores", chips: ["12 days late"], amt: "3,000", tint: "bg-ink-soft" },
  { init: "BA", name: "Bilal Ahmed", chips: ["2 days late"], amt: "6,000", tint: "bg-vermilion" },
  { init: "NB", name: "Nadia Bibi", chips: [], amt: "1,800", tint: "bg-warn" },
  { init: "HF", name: "Hamza Farooq", chips: ["Settled"], amt: "0", tint: "bg-vermilion" },
];

export function RegisterPage() {
  return (
    <div className="px-6 pb-6">
      <p className={tag}>Same khata, now in the app</p>
      <h3 className="mt-1 text-3xl font-extrabold tracking-tight">Register</h3>
      <p className="text-sm text-ink-soft">5 of 10 people on the free plan.</p>
      <ul className="mt-4 border-y-[1.5px] border-ink">
        {people.map((p) => (
          <li key={p.name} className="flex items-center gap-3 border-b border-rule py-3 last:border-b-0">
            <span className={`grid size-10 shrink-0 place-items-center text-sm font-bold text-cream ${p.tint}`}>{p.init}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{p.name}</span>
              <span className="mt-0.5 flex flex-wrap gap-1">
                {p.chips.map((c) => <span key={c} className="rounded-full border border-rule px-2 text-[11px] text-ink-soft">{c}</span>)}
              </span>
            </span>
            <span className="font-mono font-semibold tabular-nums">Rs {p.amt}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgentPage() {
  return (
    <div className="px-6 pb-6">
      <p className={tag}>The agent wrote this for you</p>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <h3 className="text-2xl font-extrabold tracking-tight">Tariq Mehmood</h3>
        <span className="font-mono text-xl font-bold">Rs 5,000</span>
      </div>
      <p className="text-sm text-ink-soft">24 days late. Disputes Rs 3,500, so the draft covers only the undisputed part.</p>

      <ul className="mt-3 space-y-1 border-l-[3px] border-vermilion pl-3 text-[13px] text-ink-soft">
        <li><b className="text-ink">Read the ledger.</b> 2 entries, Rs 8,500 in total.</li>
        <li><b className="text-ink">Checked history.</b> Polite 14 days ago, firm 4 days ago, no payment.</li>
        <li><b className="text-ink">Read his reply.</b> Rs 3,500 is disputed, so it is left out.</li>
        <li><b className="text-ink">Decided.</b> Firm tone, ask for Rs 5,000 only.</li>
      </ul>

      <div className="mt-3 inline-flex border border-ink text-xs" aria-hidden>
        {["Polite", "Firm", "Final"].map((t) => <span key={t} className={`px-3 py-1 ${t === "Firm" ? "bg-ink text-cream" : ""}`}>{t}</span>)}
      </div>
      <div className="mt-3 max-w-[92%] rounded-lg rounded-tl-none bg-[#DCF8C6] px-3 py-2 text-[15px] leading-snug shadow-sm">
        Tariq sahib, udhaar ka Rs 5,000 24 din se baqi hai. Rs 3,500 wali baat hum dekh lete hain. Baqi meherbani karke is hafte tak ada kar dein. Shukriya.
        <span className="mt-0.5 block text-right text-[11px] text-ink-soft">Draft · not sent</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
        <span className="inline-flex h-10 items-center gap-1.5 bg-vermilion px-4 text-sm font-semibold text-cream"><Check className="size-4" />Approve · send on WhatsApp</span>
        <span className="inline-flex h-10 items-center border border-rule px-4 text-sm">Skip today</span>
      </div>
    </div>
  );
}

const weeks = [["Wk 1", 8], ["Wk 2", 8], ["Wk 3", 92], ["Now", 56]] as const;

export function DeskPage({ active }: { active: boolean }) {
  const total = useCountUp(active ? 19300 : 0, 1100);
  const recovered = useCountUp(active ? 7500 : 0, 1100);
  return (
    <div className="px-5 pb-5">
      <div className="bg-ink p-5 text-cream">
        <p className="font-mono text-xs text-cream/60">Saturday 19 December · Khan General Store</p>
        <h3 className="mt-1 text-3xl font-extrabold tracking-tight">Good evening.</h3>
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-cream/60">Total outstanding</p>
            <p className="font-mono text-3xl font-bold tabular-nums sm:text-4xl">Rs {Math.round(total).toLocaleString("en-PK")}</p>
            <p className="text-xs text-cream/60">4 people owe you</p>
          </div>
          <div className="text-center">
            <div className="grid size-16 place-items-center rounded-full" style={{ background: `conic-gradient(#D2381F ${active ? 56 * 3.6 : 0}deg, rgba(251,246,234,.15) 0)`, transition: "background .8s" }}>
              <div className="grid size-12 place-items-center rounded-full bg-ink font-mono text-sm font-semibold">56</div>
            </div>
            <p className="mt-1 text-[11px] text-cream/60">Health</p>
          </div>
        </div>
        <p className="mt-4 text-sm">3 drafts need your OK. Nothing goes out until you approve.</p>
        <span aria-hidden className="mt-3 inline-flex h-9 items-center bg-vermilion px-4 text-sm font-semibold">Review 3 drafts</span>
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-4 border-[1.5px] border-ink p-4">
        <div>
          <p className="text-xs text-ink-soft">Recovered by agent</p>
          <p className="font-mono text-2xl font-bold tabular-nums">Rs {Math.round(recovered).toLocaleString("en-PK")}</p>
        </div>
        <div className="flex h-20 items-end gap-2" aria-hidden>
          {weeks.map(([l, h], i) => (
            <div key={l} className="flex w-9 flex-col items-center gap-1">
              <div className={`w-full origin-bottom ${i === 3 ? "bg-vermilion" : "bg-ink/70"}`} style={{ height: `${h * 0.6}px`, transform: `scaleY(${active ? 1 : 0})`, transition: `transform .7s ${0.3 + i * 0.12}s cubic-bezier(.2,.8,.2,1)` }} />
              <span className="font-mono text-[9px] text-ink-soft">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[["Collected", "Rs 7,500"], ["Overdue", "3 people"], ["Drafts", "3 waiting"]].map(([k, v]) => (
          <div key={k} className="border border-rule py-2"><dt className="text-[11px] text-ink-soft">{k}</dt><dd className="font-mono text-sm font-semibold">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
