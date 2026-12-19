"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { draftReminder, toneForDaysLate } from "@/lib/drafts";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./use-reduced-motion";
import type { Tone } from "@/types";

const why: Record<Tone, string> = {
  polite: "Only a few days late. A gentle nudge keeps the relationship warm.",
  firm: "A week or more has passed. It asks for a clear date this week.",
  final: "Three weeks late. Still respectful, but it says what happens next.",
};
const label: Record<Tone, string> = { polite: "Polite", firm: "Firm", final: "Final" };

export function ToneDemo() {
  const [daysState, setDays] = useState(2);
  const reduced = useReducedMotion();
  const days = reduced ? 12 : daysState;
  const [approved, setApproved] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const tone = toneForDaysLate(days);

  // When scrolled into view, sweep the slider once to show the tone changing.
  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const run = (t: number) => {
        if (touched.current) return;
        const k = Math.min(1, (t - start) / 3600);
        setDays(Math.max(2, Math.round(2 + 26 * (1 - Math.pow(1 - k, 2)))));
        if (k < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [reduced]);

  return (
    <div ref={root} className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
      <div>
        <p className="font-mono text-sm text-ink-soft">Bilal owes Rs 1,200 for ration</p>
        <label htmlFor="days-late" className="mt-6 flex items-baseline justify-between">
          <span className="text-lg font-bold">Days late</span>
          <span className="font-mono text-6xl font-bold tabular-nums text-vermilion">{days}</span>
        </label>
        <input
          id="days-late"
          type="range"
          min={1}
          max={40}
          value={days}
          onChange={(e) => { touched.current = true; setDays(Number(e.target.value)); setApproved(false); }}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-none accent-ink"
          style={{ background: "linear-gradient(to right, var(--color-rule) 0 17%, var(--color-warn) 17% 52%, var(--color-vermilion) 52% 100%)" }}
        />
        <div className="mt-2 flex justify-between text-xs text-ink-soft" aria-hidden><span>Polite</span><span>Firm</span><span>Final</span></div>
        <div className="mt-8 border-l-[5px] border-vermilion pl-4">
          <p key={tone} className="lp-pop text-lg font-bold">{label[tone]} tone</p>
          <p className="mt-1 max-w-sm text-ink-soft" aria-live="polite">{why[tone]}</p>
        </div>
      </div>

      <div className="border-[1.5px] border-ink bg-paper p-5 shadow-[6px_6px_0_0_var(--color-ink)] sm:p-8">
        <div key={tone} className="lp-pop max-w-[26rem] rounded-lg rounded-tl-none bg-[#DCF8C6] px-4 py-3 text-[17px] leading-snug shadow-sm" aria-live="polite">
          {draftReminder("Bilal", 1200, tone)}
          <span className="mt-1 block text-right text-xs text-ink-soft">Draft · not sent</span>
        </div>
        <button type="button" onClick={() => { touched.current = true; setApproved(true); }} className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11! rounded-none! px-5! text-sm! font-semibold")}>
          {approved ? <><Check className="size-4" aria-hidden />Approved</> : "Approve and open WhatsApp"}
        </button>
        {approved && <p className="lp-pop mt-2 text-sm text-ink-soft">In the app, WhatsApp opens here with the number and this message filled in. You press send.</p>}
      </div>
    </div>
  );
}
