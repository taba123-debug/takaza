"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCheck, RotateCcw, Sparkles } from "lucide-react";
import { draftReminder, toneForDaysLate } from "@/lib/drafts";
import { useReducedMotion } from "./use-reduced-motion";
import type { Tone } from "@/types";

type Msg = { id: number; kind: "out" | "in" | "note"; text: string; approved?: boolean };

const label: Record<Tone, string> = { polite: "Polite", firm: "Firm", final: "Final" };
const zone: Record<Tone, string> = { polite: "bg-rule", firm: "bg-warn", final: "bg-vermilion" };
const noteFor = (tone: Tone, day: number) =>
  ({
    polite: `Day ${day} · The due date passed. The agent drafted a polite reminder.`,
    firm: `Day ${day} · Friday came and went with no payment. The agent drafted a firm reminder.`,
    final: `Day ${day} · Still unpaid. The agent drafted a final reminder.`,
  })[tone];

const DAYS = 30;

/** Plays 30 days of one debt in a chat window, or lets the visitor scrub to any day. */
export function ToneDemo() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [day, setDay] = useState(1);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const paused = useRef(false);
  const live = !reduced && mode === "auto";

  useEffect(() => {
    if (!live) return;
    let dead = false;
    let id = 0;
    const sleep = async (ms: number) => {
      await new Promise((r) => setTimeout(r, ms));
      while (paused.current && !dead) await new Promise((r) => setTimeout(r, 120));
      if (dead) throw new Error("stop");
    };
    const run = async () => {
      try {
        await sleep(0);
        for (;;) {
          setMsgs([]); setDay(1); setTyping(false);
          await sleep(900);
          let d = 1;
          const tick = async (to: number) => { while (d < to) { await sleep(170); d++; setDay(d); } };
          const add = (m: Omit<Msg, "id">) => { const mid = ++id; setMsgs((x) => [...x, { ...m, id: mid }]); return mid; };
          const draft = async (tone: Tone) => {
            const text = draftReminder("Bilal", 1200, tone);
            add({ kind: "note", text: noteFor(tone, d) });
            await sleep(800);
            setTyping(true); await sleep(1000); setTyping(false);
            const mid = add({ kind: "out", text: "" });
            for (let i = 2; i <= text.length + 1; i += 2) {
              const part = text.slice(0, i);
              setMsgs((x) => x.map((m) => (m.id === mid ? { ...m, text: part } : m)));
              await sleep(22);
            }
            await sleep(500);
            setMsgs((x) => x.map((m) => (m.id === mid ? { ...m, approved: true } : m)));
            await sleep(900);
          };

          await tick(3); await draft("polite");
          await tick(5);
          setTyping(true); await sleep(1100); setTyping(false);
          add({ kind: "in", text: "Friday tak kar dunga, sahib." });
          await sleep(900);
          add({ kind: "note", text: "Promise noted. The agent booked a check for Saturday." });
          await sleep(900);
          await tick(12); await draft("firm");
          await tick(24); await draft("final");
          await tick(DAYS); await sleep(3200);
        }
      } catch { /* unmounted or switched to manual */ }
    };
    run();
    return () => { dead = true; };
  }, [live]);

  const shownDay = reduced && mode === "auto" ? 12 : day;
  const tone = toneForDaysLate(shownDay);
  const manualMsgs: Msg[] = [
    { id: 1, kind: "note", text: noteFor(tone, shownDay) },
    { id: 2, kind: "out", text: draftReminder("Bilal", 1200, tone) },
  ];
  const shown = live ? msgs : manualMsgs;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-center" onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}>
      <div>
        <p className="font-mono text-sm text-ink-soft">Bilal Ahmed · ration · Rs 1,200</p>

        <div className="mt-5 flex items-end gap-5">
          <div>
            <p className="text-sm font-semibold text-ink-soft">Days since due</p>
            <p className="font-mono text-7xl font-bold leading-none tabular-nums text-vermilion sm:text-8xl" aria-live="off">{shownDay}</p>
          </div>
          <p key={tone} className="lp-pop mb-2 border-[1.5px] border-ink bg-card px-3 py-1 text-sm font-bold shadow-[3px_3px_0_0_var(--color-ink)]">{label[tone]} tone</p>
        </div>

        <div className="mt-6 grid max-w-md grid-cols-10 gap-1" aria-hidden>
          {Array.from({ length: DAYS }, (_, i) => {
            const n = i + 1;
            const reached = n <= shownDay;
            return (
              <span
                key={n}
                className={`h-6 border transition-all duration-300 ${reached ? `${zone[toneForDaysLate(n)]} border-ink/60` : "border-rule bg-transparent"} ${n === shownDay ? "scale-125 border-ink shadow-[2px_2px_0_0_var(--color-ink)]" : ""}`}
              />
            );
          })}
        </div>

        <label htmlFor="days-late" className="mt-6 block text-sm font-semibold">Drag to jump to any day</label>
        <input
          id="days-late"
          type="range"
          min={1}
          max={DAYS}
          value={shownDay}
          onChange={(e) => { setMode("manual"); setDay(Number(e.target.value)); }}
          className="mt-2 h-2 w-full max-w-md cursor-pointer appearance-none rounded-none accent-ink"
          style={{ background: "linear-gradient(to right, var(--color-rule) 0 20%, var(--color-warn) 20% 70%, var(--color-vermilion) 70% 100%)" }}
        />
        <div className="mt-2 flex h-9 items-center">
          {mode === "manual" && !reduced ? (
            <button type="button" onClick={() => setMode("auto")} className="inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-vermilion decoration-2 underline-offset-4 hover:text-vermilion-deep">
              <RotateCcw className="size-4" aria-hidden />Replay the story
            </button>
          ) : (
            <p className="text-sm text-ink-soft">Every message waits for your approval.</p>
          )}
        </div>
      </div>

      {/* chat window */}
      <div className="mx-auto w-full max-w-[380px] border-[1.5px] border-ink bg-card shadow-[6px_6px_0_0_var(--color-ink)]">
        <div className="flex items-center gap-3 bg-ink px-4 py-3 text-cream">
          <span className="grid size-9 place-items-center bg-vermilion text-xs font-bold">BA</span>
          <div className="leading-tight">
            <p className="text-sm font-bold">Bilal Ahmed</p>
            <p className="text-[11px] text-cream/70" aria-live="off">{live && typing ? "typing…" : "online"}</p>
          </div>
        </div>
        <div
          className="flex h-[400px] flex-col justify-end gap-2 overflow-hidden bg-paper px-3 py-3"
          style={{ maskImage: "linear-gradient(to bottom, transparent 0, #000 16%)" }}
          aria-label="Chat preview"
        >
          {shown.map((m) =>
            m.kind === "note" ? (
              <p key={m.id} className="lp-pop mx-auto flex max-w-[92%] items-start gap-1.5 border border-rule bg-card px-2.5 py-1.5 text-[11px] leading-snug text-ink-soft">
                <Sparkles className="mt-0.5 size-3 shrink-0 text-vermilion" aria-hidden />{m.text}
              </p>
            ) : m.kind === "in" ? (
              <p key={m.id} className="lp-pop max-w-[80%] self-start rounded-lg rounded-tl-none bg-white px-3 py-2 text-[14px] shadow-sm">{m.text}</p>
            ) : (
              <div key={m.id} className="lp-pop max-w-[88%] self-end rounded-lg rounded-tr-none bg-[#DCF8C6] px-3 py-2 text-[14px] leading-snug shadow-sm">
                {m.text}
                <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-ink-soft">
                  {live ? (m.approved ? <>You approved <CheckCheck className="size-3.5 text-[#34B7F1]" aria-hidden /></> : "Draft · not sent") : "Draft · waiting for you"}
                </span>
              </div>
            ),
          )}
          {live && typing && (
            <div className="self-start rounded-lg rounded-tl-none bg-white px-3 py-2.5 shadow-sm" aria-hidden>
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-ink-soft motion-safe:animate-bounce" style={{ animationDelay: `${i * 140}ms` }} />)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
