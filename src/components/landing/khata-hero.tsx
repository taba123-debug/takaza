"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { parseQuickAdd } from "@/lib/parser";
import { rs } from "@/lib/money";
import { useCountUp } from "./use-count-up";
import { useReducedMotion } from "./use-reduced-motion";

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

const grid = "grid grid-cols-[1fr_4.5rem_4.5rem] sm:grid-cols-[1fr_6rem_4.5rem_4.5rem]";
const num = "text-right font-mono text-base font-semibold tabular-nums";

export function KhataPage() {
  const [text, setText] = useState("");
  const [committed, setCommitted] = useState(examples[0]);
  const [auto, setAuto] = useState(true);
  const autoRef = useRef(true);
  const reduced = useReducedMotion();

  // Types each example in turn until the visitor takes over.
  useEffect(() => {
    if (reduced) return;
    let i = 0;
    let c = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      if (!autoRef.current) return;
      if (c <= examples[i].length) {
        setText(examples[i].slice(0, c++));
        t = setTimeout(step, 55 + Math.random() * 45);
      } else {
        setCommitted(examples[i]);
        t = setTimeout(() => { i = (i + 1) % examples.length; c = 0; step(); }, 2600);
      }
    };
    t = setTimeout(step, 1400);
    return () => clearTimeout(t);
  }, [reduced]);

  const shownText = reduced ? committed : text;
  const typing = auto && !reduced;

  const takeOver = (value: string) => { autoRef.current = false; setAuto(false); setText(value); setCommitted(value); };

  const result = useMemo(() => parseQuickAdd(committed), [committed]);
  const added = result.ok ? result.entry : null;
  const delta = added ? (added.kind === "payment" ? -added.amount : added.amount) : 0;
  const total = useCountUp(existing.reduce((n, r) => n + r.baqi, 0) + delta);

  return (
    <div className="relative flex h-full flex-col">
      <div aria-hidden className="absolute inset-y-0 left-8 w-[5px] border-x border-vermilion/60 sm:left-10" />

      <div className="relative pl-14 pr-4 pt-5 sm:pl-[4.5rem] sm:pr-6">
        <p className="font-mono text-xs text-ink-soft">Sharif General Store · Khata</p>
        <label htmlFor="khata-input" className="mt-3 block text-sm font-medium text-ink-soft">Write an entry the way you would say it</label>
        <div className="relative">
          <input
            id="khata-input"
            value={shownText}
            onFocus={() => { autoRef.current = false; setAuto(false); }}
            onChange={(e) => takeOver(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="mt-1 h-12 w-full border-0 border-b-2 border-vermilion bg-transparent px-0 text-xl font-bold text-vermilion-deep outline-none placeholder:text-vermilion/40 focus-visible:border-b-4 sm:text-2xl"
          />
          {typing && (
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex items-end text-xl font-bold sm:text-2xl">
              <span className="invisible whitespace-pre">{text}</span>
              <span className="lp-caret ml-px h-[1.1em] w-0.5 bg-vermilion" />
            </span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {examples.map((x) => (
            <button key={x} type="button" onClick={() => takeOver(x)} className="text-sm text-ink-soft underline decoration-rule decoration-2 underline-offset-4 hover:text-vermilion-deep hover:decoration-vermilion">{x}</button>
          ))}
        </div>
      </div>

      <div className="lp-ruled relative mt-4 flex-1 pb-1 pl-14 pr-4 sm:pl-[4.5rem] sm:pr-6" role="table" aria-label="Khata">
        <div role="row" className={`${grid} h-11 items-center text-sm font-semibold text-ink-soft`}>
          <span role="columnheader">Naam</span>
          <span role="columnheader" className="hidden sm:block">Tafseel</span>
          <span role="columnheader" className="text-right">Jama</span>
          <span role="columnheader" className="text-right">Baqi</span>
        </div>

        {existing.map((r) => (
          <div role="row" key={r.name} className={`${grid} h-11 items-center`}>
            <span role="cell" className="truncate text-lg font-bold">{r.name}</span>
            <span role="cell" className="hidden text-sm text-ink-soft sm:block">{r.note}</span>
            <span role="cell" />
            <span role="cell" className={num}>{r.baqi.toLocaleString("en-PK")}</span>
          </div>
        ))}

        {added ? (
          <div role="row" key={`${added.person}-${added.amount}-${added.kind}`} className={`${grid} lp-write h-11 items-center text-vermilion-deep`}>
            <span role="cell" className="truncate text-lg font-bold"><span className="lp-mark px-1">{added.person}</span></span>
            <span role="cell" className="hidden text-sm sm:block">{dueLabel(added.dueDate)}</span>
            <span role="cell" className={num}>{added.kind === "payment" ? added.amount.toLocaleString("en-PK") : ""}</span>
            <span role="cell" className={num}>{added.kind === "udhaar" ? added.amount.toLocaleString("en-PK") : ""}</span>
          </div>
        ) : (
          <div role="row" className="flex h-11 items-center text-sm font-medium text-vermilion-deep" aria-live="polite">{result.ok ? null : result.reason}</div>
        )}

        <div role="row" className="flex h-11 items-center justify-between border-t-2 border-double border-ink/70">
          <span role="cell" className="font-bold">Kul baqi</span>
          <span role="cell" className="whitespace-nowrap font-mono text-xl font-bold tabular-nums">{rs(total)}</span>
        </div>
      </div>
    </div>
  );
}
