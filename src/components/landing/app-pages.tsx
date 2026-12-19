"use client";
import { Check } from "lucide-react";
import { useCountUp } from "./use-count-up";
import { useTyped, type PageState } from "./use-typed";

const k = (n: number) => ({ "--k": n }) as React.CSSProperties;
const tag = "lp-item font-mono text-[11px] text-ink-soft";

const people = [
  { init: "TM", name: "Tariq Mehmood", chips: ["Disputes Rs 3,500", "24 days late"], amt: "8,500", tint: "bg-warn" },
  { init: "SS", name: "Sana Stores", chips: ["12 days late"], amt: "3,000", tint: "bg-ink-soft" },
  { init: "BA", name: "Bilal Ahmed", chips: ["2 days late"], amt: "6,000", tint: "bg-vermilion" },
  { init: "NB", name: "Nadia Bibi", chips: [], amt: "1,800", tint: "bg-warn" },
];

export function RegisterPage({ state }: { state: PageState }) {
  return (
    <div className="px-5 pb-4" data-state={state}>
      <p className={tag} style={k(0)}>Same khata, now in the app</p>
      <h3 className="lp-item text-2xl font-extrabold tracking-tight" style={k(1)}>Register</h3>
      <ul className="mt-3 border-y-[1.5px] border-ink">
        {people.map((p, i) => (
          <li key={p.name} className="lp-item flex items-center gap-3 border-b border-rule py-2.5 last:border-b-0" style={k(2 + i)}>
            <span className={`grid size-9 shrink-0 place-items-center text-xs font-bold text-cream ${p.tint}`}>{p.init}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{p.name}</span>
              <span className="flex flex-wrap gap-1">
                {p.chips.map((c) => <span key={c} className="rounded-full border border-rule px-1.5 text-[10px] text-ink-soft">{c}</span>)}
              </span>
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums">Rs {p.amt}</span>
          </li>
        ))}
      </ul>
      <p className="lp-item mt-3 text-xs text-ink-soft" style={k(7)}>4 of 10 people on the free plan.</p>
    </div>
  );
}

const draft = "Tariq sahib, udhaar ka Rs 5,000 24 din se baqi hai. Rs 3,500 wali baat hum dekh lete hain. Baqi meherbani karke is hafte tak ada kar dein. Shukriya.";

export function AgentPage({ state }: { state: PageState }) {
  const typed = useTyped(draft, state, 1300);
  return (
    <div className="px-5 pb-4" data-state={state}>
      <p className={tag} style={k(0)}>The agent wrote this for you</p>
      <div className="lp-item flex items-baseline justify-between gap-3" style={k(1)}>
        <h3 className="text-xl font-extrabold tracking-tight">Tariq Mehmood</h3>
        <span className="font-mono text-lg font-bold">Rs 5,000</span>
      </div>
      <ul className="mt-2 space-y-0.5 border-l-[3px] border-vermilion pl-2.5 text-[12px] leading-snug text-ink-soft">
        {[
          ["Read the ledger.", "2 entries, Rs 8,500."],
          ["Checked history.", "Polite, then firm. No payment."],
          ["Read his reply.", "Rs 3,500 is disputed, so it is left out."],
          ["Decided.", "Firm tone, ask for Rs 5,000 only."],
        ].map(([b, t], i) => (
          <li key={b} className="lp-item" style={k(2 + i)}><b className="text-ink">{b}</b> {t}</li>
        ))}
      </ul>
      <div className="lp-item mt-3 inline-flex border border-ink text-[11px]" style={k(6)} aria-hidden>
        {["Polite", "Firm", "Final"].map((t) => <span key={t} className={`px-2.5 py-0.5 ${t === "Firm" ? "bg-ink text-cream" : ""}`}>{t}</span>)}
      </div>
      <div className="lp-item mt-2 min-h-[5.6rem] rounded-lg rounded-tl-none bg-[#DCF8C6] px-3 py-2 text-[13px] leading-snug shadow-sm" style={k(7)}>
        <span aria-label={draft}>{typed}</span>
        <span className="mt-0.5 block text-right text-[10px] text-ink-soft">Draft · not sent</span>
      </div>
      <div className="lp-item mt-3 flex flex-wrap gap-2" style={k(8)} aria-hidden>
        <span className="inline-flex h-8 items-center gap-1.5 bg-vermilion px-3 text-xs font-semibold text-cream"><Check className="size-3.5" />Approve · send on WhatsApp</span>
        <span className="inline-flex h-8 items-center border border-rule px-3 text-xs">Skip today</span>
      </div>
    </div>
  );
}

const weeks = [["Wk 1", 8], ["Wk 2", 8], ["Wk 3", 92], ["Now", 56]] as const;

export function DeskPage({ state }: { state: PageState }) {
  const reached = state !== "ahead";
  const total = useCountUp(reached ? 19300 : 0, 1100);
  const recovered = useCountUp(reached ? 7500 : 0, 1100);
  return (
    <div className="px-4 pb-4" data-state={state}>
      <div className="lp-item bg-ink p-4 text-cream" style={k(0)}>
        <p className="font-mono text-[10px] text-cream/60">Saturday 19 December · Khan General Store</p>
        <h3 className="text-2xl font-extrabold tracking-tight">Good evening.</h3>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-cream/60">Total outstanding</p>
            <p className="font-mono text-2xl font-bold tabular-nums">Rs {Math.round(total).toLocaleString("en-PK")}</p>
          </div>
          <div className="text-center">
            <div className="grid size-14 place-items-center rounded-full" style={{ background: `conic-gradient(#D2381F ${reached ? 56 * 3.6 : 0}deg, rgba(251,246,234,.15) 0)`, transition: "background .8s" }}>
              <div className="grid size-10 place-items-center rounded-full bg-ink font-mono text-xs font-semibold">56</div>
            </div>
            <p className="mt-0.5 text-[10px] text-cream/60">Health</p>
          </div>
        </div>
        <p className="mt-2 text-xs">3 drafts need your OK. Nothing goes out until you approve.</p>
      </div>

      <div className="lp-item mt-2.5 grid grid-cols-[1fr_auto] items-end gap-3 border-[1.5px] border-ink p-3" style={k(2)}>
        <div>
          <p className="text-[11px] text-ink-soft">Recovered by agent</p>
          <p className="font-mono text-xl font-bold tabular-nums">Rs {Math.round(recovered).toLocaleString("en-PK")}</p>
        </div>
        <div className="flex h-14 items-end gap-1.5" aria-hidden>
          {weeks.map(([l, h], i) => (
            <div key={l} className="flex w-8 flex-col items-center gap-0.5">
              <div className={`w-full origin-bottom ${i === 3 ? "bg-vermilion" : "bg-ink/70"}`} style={{ height: `${h * 0.42}px`, transform: `scaleY(${reached ? 1 : 0})`, transition: `transform .7s ${0.8 + i * 0.12}s cubic-bezier(.2,.8,.2,1)` }} />
              <span className="font-mono text-[8px] text-ink-soft">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <dl className="mt-2.5 grid grid-cols-3 gap-2 text-center">
        {[["Collected", "Rs 7,500"], ["Overdue", "3 people"], ["Drafts", "3 waiting"]].map(([kk, v], i) => (
          <div key={kk} className="lp-item border border-rule py-1.5" style={k(4 + i)}><dt className="text-[10px] text-ink-soft">{kk}</dt><dd className="font-mono text-xs font-semibold">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
