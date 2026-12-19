"use client";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCheck } from "lucide-react";
import { parseQuickAdd } from "@/lib/parser";
import { draftReminder } from "@/lib/drafts";
import { rs } from "@/lib/money";
import type { Tone } from "@/types";

const examples = ["Ali ko 500 udhaar, Friday tak", "Sana ko 2 hazar udhaar kal tak", "Hamza fees 3000 mil gayi"];
const tones: Tone[] = ["polite", "firm", "final"];

export function HeroDemo() {
  const [text, setText] = useState(examples[0]);
  const [tone, setTone] = useState<Tone>("polite");
  const result = useMemo(() => parseQuickAdd(text), [text]);

  return (
    <div className="border-[1.5px] border-ink bg-card shadow-[6px_6px_0_0_var(--color-ink)]" aria-label="Live demo">
      <div className="flex items-center gap-1.5 border-b border-rule bg-paper px-3 py-2" aria-hidden>
        <span className="size-2.5 rounded-full bg-vermilion" /><span className="size-2.5 rounded-full bg-warn" /><span className="size-2.5 rounded-full bg-ok" />
        <span className="ml-2 font-mono text-xs text-ink-soft">try it · nothing is saved</span>
      </div>
      <div className="space-y-4 p-4">
        <div>
          <label htmlFor="demo" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">1 · Say it your way</label>
          <input id="demo" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 h-11 w-full border-[1.5px] border-ink bg-cream px-3 text-base outline-none focus:ring-2 focus:ring-vermilion" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {examples.map((x) => <button key={x} type="button" onClick={() => setText(x)} className="rounded-sm border border-rule px-2 py-1 text-xs text-ink-soft hover:border-ink">{x}</button>)}
          </div>
        </div>

        <div aria-live="polite">
          <div className="text-xs font-semibold uppercase tracking-wide text-ink-soft">2 · The agent understood</div>
          {result.ok ? (
            <dl className="mt-1 grid grid-cols-4 gap-2 border border-rule bg-paper p-3 text-sm">
              <div><dt className="text-xs text-ink-soft">Name</dt><dd className="font-bold">{result.entry.person}</dd></div>
              <div><dt className="text-xs text-ink-soft">Amount</dt><dd className="font-mono font-bold">{rs(result.entry.amount)}</dd></div>
              <div><dt className="text-xs text-ink-soft">Type</dt><dd className="font-bold">{result.entry.kind === "payment" ? "Payment" : "Udhaar"}</dd></div>
              <div><dt className="text-xs text-ink-soft">Due</dt><dd className="font-bold">{result.entry.dueDate?.slice(5) ?? "—"}</dd></div>
            </dl>
          ) : <p className="mt-1 border border-vermilion bg-paper p-3 text-sm">{result.reason}</p>}
        </div>

        {result.ok && result.entry.kind === "udhaar" && (
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">3 · Later, it drafts the reminder</span>
              <div role="tablist" aria-label="Tone" className="flex border border-ink text-xs">
                {tones.map((t) => <button key={t} role="tab" aria-selected={tone === t} onClick={() => setTone(t)} className={`px-2.5 py-1 capitalize ${tone === t ? "bg-ink text-cream" : "hover:bg-paper"}`}>{t}</button>)}
              </div>
            </div>
            <div className="mt-2 max-w-[92%] rounded-lg rounded-tl-none bg-[#DCF8C6] p-3 text-sm shadow-sm">
              {draftReminder(result.entry.person, result.entry.amount, tone)}
              <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-ink-soft">9:12 AM <CheckCheck className="size-3.5 text-[#34B7F1]" aria-hidden /></div>
            </div>
            <p className="mt-2 flex items-center gap-1 text-xs text-ink-soft"><ArrowRight className="size-3" aria-hidden /> You approve. WhatsApp opens with this ready to send.</p>
          </div>
        )}
      </div>
    </div>
  );
}
