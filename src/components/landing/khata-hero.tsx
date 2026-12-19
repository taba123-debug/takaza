"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { parseQuickAdd } from "@/lib/parser";
import { rs } from "@/lib/money";
import { useCountUp } from "./use-count-up";
import { useReducedMotion } from "./use-reduced-motion";
import type { PageState } from "./use-typed";

const examples = ["Ali ko 500 udhaar, Friday tak", "Sana ko 2 hazar udhaar kal tak", "Hamza fees 3000 mil gayi"];

const existing = [
  { name: "Hamza", note: "fees", baqi: 3000 },
  { name: "Bilal", note: "ration", baqi: 1200 },
  { name: "Zainab", note: "kapray", baqi: 4500 },
];

function dueLabel(iso?: string | null) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

const k = (n: number) => ({ "--k": n }) as React.CSSProperties;
const grid = "grid grid-cols-[1fr_4rem_4rem] sm:grid-cols-[1fr_5.5rem_3.5rem_4rem]";
const num = "text-right font-mono text-sm font-semibold tabular-nums";

export function KhataPage({ state }: { state: PageState }) {
  const [text, setText] = useState("");
  const [committed, setCommitted] = useState("");
  const [auto, setAuto] = useState(true);
  const autoRef = useRef(true);
  const reduced = useReducedMotion();

  // While this page is showing, types each example in turn until the visitor takes over.
  useEffect(() => {
    if (reduced || state !== "current") return;
    let i = 0;
    let c = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      if (!autoRef.current) return;
      if (c <= examples[i].length) {
        setText(examples[i].slice(0, c++));
        t = setTimeout(step, 32 + Math.random() * 26);
      } else {
        setCommitted(examples[i]);
        t = setTimeout(() => { i = (i + 1) % examples.length; c = 0; step(); }, 2200);
      }
    };
    t = setTimeout(() => { if (autoRef.current) { setText(""); setCommitted(""); } step(); }, 1000);
    return () => clearTimeout(t);
  }, [reduced, state]);

  const shownText = reduced ? examples[0] : text;
  const shownCommitted = reduced ? examples[0] : committed;
  const typing = auto && !reduced && state === "current";

  const takeOver = (value: string) => { autoRef.current = false; setAuto(false); setText(value); setCommitted(value); };

  const result = useMemo(() => (shownCommitted ? parseQuickAdd(shownCommitted) : null), [shownCommitted]);
  const added = result && result.ok ? result.entry : null;
  const delta = added ? (added.kind === "payment" ? -added.amount : added.amount) : 0;
  const total = useCountUp(existing.reduce((n, r) => n + r.baqi, 0) + delta);

  return (
    <div className="relative flex h-full flex-col" data-state={state}>
      <div aria-hidden className="absolute inset-y-0 left-6 w-[4px] border-x border-vermilion/60" />

      <div className="relative pl-10 pr-4">
        <p className="lp-item font-mono text-[11px] text-ink-soft" style={k(0)}>Sharif General Store · Khata</p>
        <label htmlFor="khata-input" className="lp-item mt-2 block text-xs font-medium text-ink-soft" style={k(1)}>Write it the way you say it</label>
        <div className="lp-item relative" style={k(2)}>
          <input
            id="khata-input"
            value={shownText}
            onFocus={() => { autoRef.current = false; setAuto(false); }}
            onChange={(e) => takeOver(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="h-10 w-full border-0 border-b-2 border-vermilion bg-transparent px-0 text-lg font-bold text-vermilion-deep outline-none focus-visible:border-b-4"
          />
          {typing && (
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2 flex items-end text-lg font-bold">
              <span className="invisible whitespace-pre">{text}</span>
              <span className="lp-caret ml-px h-[1.05em] w-0.5 bg-vermilion" />
            </span>
          )}
        </div>
      </div>

      <div className="lp-ruled-sm relative mt-3 flex-1 pl-10 pr-4" role="table" aria-label="Khata">
        <div role="row" className={`${grid} lp-item h-9 items-center text-xs font-semibold text-ink-soft`} style={k(3)}>
          <span role="columnheader">Naam</span>
          <span role="columnheader" className="hidden sm:block">Tafseel</span>
          <span role="columnheader" className="text-right">Jama</span>
          <span role="columnheader" className="text-right">Baqi</span>
        </div>

        {existing.map((r, i) => (
          <div role="row" key={r.name} className={`${grid} lp-item h-9 items-center`} style={k(4 + i)}>
            <span role="cell" className="truncate font-bold">{r.name}</span>
            <span role="cell" className="hidden text-xs text-ink-soft sm:block">{r.note}</span>
            <span role="cell" />
            <span role="cell" className={num}>{r.baqi.toLocaleString("en-PK")}</span>
          </div>
        ))}

        {added ? (
          <div role="row" key={`${added.person}-${added.amount}-${added.kind}`} className={`${grid} lp-write h-9 items-center text-vermilion-deep`}>
            <span role="cell" className="truncate font-bold"><span className="lp-mark px-1">{added.person}</span></span>
            <span role="cell" className="hidden text-xs sm:block">{dueLabel(added.dueDate)}</span>
            <span role="cell" className={num}>{added.kind === "payment" ? added.amount.toLocaleString("en-PK") : ""}</span>
            <span role="cell" className={num}>{added.kind === "udhaar" ? added.amount.toLocaleString("en-PK") : ""}</span>
          </div>
        ) : (
          <div role="row" className="flex h-9 items-center text-xs font-medium text-vermilion-deep" aria-live="polite">
            {result && !result.ok ? result.reason : null}
          </div>
        )}

        <div role="row" className="lp-item flex h-9 items-center justify-between border-t-2 border-double border-ink/70" style={k(7)}>
          <span role="cell" className="text-sm font-bold">Kul baqi</span>
          <span role="cell" className="whitespace-nowrap font-mono text-lg font-bold tabular-nums">{rs(total)}</span>
        </div>
      </div>
    </div>
  );
}
