"use client";
import { useEffect, useRef, useState } from "react";
import { CheckCheck, Pause, Play, RotateCcw } from "lucide-react";
import { PhoneChatIllustration } from "@/components/illustrations/ledger";
import { cn } from "@/lib/utils";

/** After recording a real demo, paste the YouTube embed URL here (https://www.youtube.com/embed/ID). */
export const DEMO_VIDEO_URL: string | null = null;

const SCENE = 4600;
const W = 720, H = 405;
const scenes = [
  { title: "Your Desk", caption: "Everything owed, in one place." },
  { title: "Quick-add", caption: "Say it like you would to a friend." },
  { title: "Agent drafts", caption: "It explains why. You decide." },
  { title: "WhatsApp", caption: "One tap. Message ready." },
  { title: "Money back", caption: "Logged and credited to the agent." },
];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const count = (from: number, to: number, p: number) => Math.round(from + (to - from) * clamp(p));
const rs = (n: number) => "Rs " + n.toLocaleString("en-PK");
const type = (s: string, local: number, start: number, dur: number) => s.slice(0, Math.floor(clamp((local - start) / dur) * s.length));

function Chrome({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col bg-cream text-ink">
      <div className="flex items-center gap-1.5 border-b border-rule bg-paper px-3 py-2"><i className="size-2.5 rounded-full bg-vermilion" /><i className="size-2.5 rounded-full bg-warn" /><i className="size-2.5 rounded-full bg-ok" /><span className="ml-3 flex-1 bg-cream px-3 py-0.5 font-mono text-[11px] text-ink-soft">tagaza.app/{path}</span></div>
      <div className="flex items-center gap-5 border-b-[1.5px] border-ink px-4 py-2 text-xs font-semibold"><span className="font-extrabold">Tagaza</span>{["Desk", "Register", "Agent", "Settings"].map((x) => <span key={x} className={x.toLowerCase() === path.split("/")[0] ? "text-vermilion-deep underline underline-offset-8" : "text-ink-soft"}>{x}</span>)}</div>
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </div>
  );
}

function SceneDesk({ l }: { l: number }) {
  const bars = [30, 44, 58, 80];
  return (
    <Chrome path="desk">
      <div className="grid h-full grid-cols-[1.2fr_1fr] bg-ink text-cream">
        <div className="p-4">
          <div className="font-mono text-[10px] text-cream/60">Saturday · Khan General Store</div>
          <div className="text-xl font-extrabold">Good morning.</div>
          <div className="mt-2 text-[10px] uppercase tracking-widest text-cream/60">Total outstanding</div>
          <div className="font-mono text-3xl font-semibold">{rs(count(0, 19300, l / 1200))}</div>
          <div className={cn("mt-3 inline-block bg-vermilion px-3 py-1.5 text-xs font-bold", l > 2400 && "animate-pulse")}>Review 3 drafts →</div>
        </div>
        <div className="border-l border-cream/15 p-4">
          <div className="text-[10px] uppercase tracking-widest text-cream/60">Recovered by agent</div>
          <div className="font-mono text-xl font-semibold">{rs(count(0, 11500, (l - 300) / 1200))}</div>
          <div className="mt-3 flex h-20 items-end gap-2">{bars.map((b, i) => <div key={i} className={i === 3 ? "bg-vermilion" : "bg-cream/35"} style={{ width: 28, height: `${b * clamp((l - 400 - i * 150) / 700)}%` }} />)}</div>
        </div>
      </div>
    </Chrome>
  );
}

function SceneQuick({ l }: { l: number }) {
  const s = "Ali ko 500 udhaar, Friday tak";
  return (
    <Chrome path="desk">
      <div className="border-b border-rule bg-paper p-2"><div className="flex gap-2"><div className="h-9 flex-1 border-[1.5px] border-ink bg-card px-3 py-2 text-sm">{type(s, l, 200, 1400)}<span className="animate-pulse">|</span></div><div className="bg-vermilion px-3 py-2 text-sm font-bold text-cream">Tell agent</div></div></div>
      {l > 1800 && <div className="tz-rise mt-3 border-[1.5px] border-ink bg-card p-3"><div className="font-mono text-[10px] uppercase text-vermilion-deep">Agent understood. Check before it writes.</div><div className="mt-1 grid grid-cols-4 gap-2 text-xs"><div><div className="text-ink-soft">Name</div><b>Ali</b></div><div><div className="text-ink-soft">Amount</div><b className="font-mono">Rs 500</b></div><div><div className="text-ink-soft">Entry</div><b>Udhaar</b></div><div><div className="text-ink-soft">Due</div><b>Fri</b></div></div><div className={cn("mt-2 inline-block bg-ink px-3 py-1 text-xs font-bold text-cream", l > 2800 && "scale-95 bg-ok")}>{l > 2800 ? "✓ Written" : "Write to register"}</div></div>}
      {l > 3000 && <div className="tz-rise mt-3 flex items-center justify-between border-y-[1.5px] border-ink px-1 py-2 text-sm"><span className="flex items-center gap-2"><span className="grid size-8 place-items-center bg-ink text-xs font-bold text-cream">A</span><b>Ali</b></span><span className="font-mono font-semibold">Rs 500</span></div>}
    </Chrome>
  );
}

function SceneAgent({ l }: { l: number }) {
  const steps = [["Read the ledger", "2 entries, Rs 8,500."], ["Checked history", "Polite 14 days ago. No payment."], ["Read his reply", "Rs 3,500 is disputed. Skipped."], ["Decided", "Firm tone. Ask Rs 5,000."]];
  const msg = "Tariq sahib, udhaar ka Rs 5,000 24 din se baqi hai. Is hafte tak ada kar dein. Shukriya.";
  return (
    <Chrome path="agent">
      <div className="border-[1.5px] border-ink bg-card p-3">
        <div className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="grid size-8 place-items-center bg-vermilion text-xs font-bold text-cream">TM</span><b>Tariq Mehmood</b></span><span className="font-mono font-semibold">Rs 5,000</span></div>
        <ol className="mt-2 space-y-0.5 border-y border-rule py-1.5 text-[11px]">{steps.map(([a, b], i) => <li key={a} className={cn("transition-opacity", l > 300 + i * 650 ? "opacity-100" : "opacity-0")}><span className="font-mono text-vermilion-deep">{i + 1}</span> <b>{a}.</b> {b}</li>)}</ol>
        <div className="mt-2 flex gap-1 text-[10px] font-semibold">{["Polite", "Firm", "Final"].map((x) => <span key={x} className={cn("border border-ink px-2 py-0.5", x === "Firm" && l > 3000 && "bg-ink text-cream")}>{x}</span>)}</div>
        <div className="mt-1.5 min-h-12 bg-[#DCF8C6] p-2 text-[11px]">{type(msg, l, 3000, 1300)}</div>
      </div>
    </Chrome>
  );
}

function ScenePhone({ l }: { l: number }) {
  return (
    <div className="grid h-full grid-cols-[1fr_auto] items-center gap-6 bg-paper px-10 text-ink">
      <div><div className="font-mono text-xs text-vermilion-deep">One tap</div><div className="text-3xl font-extrabold leading-tight">WhatsApp opens with the message ready.</div><p className="mt-2 text-sm text-ink-soft">He replies. The agent reads it and books the follow-up.</p><div className="mt-4 inline-flex items-center gap-2 bg-ink px-3 py-1.5 text-xs font-semibold text-cream"><CheckCheck className="size-3.5 text-[#34B7F1]" /> Delivered · Read</div></div>
      <PhoneChatIllustration key={l < 0 ? 0 : 1} className="h-[340px]" />
    </div>
  );
}

function SceneResult({ l }: { l: number }) {
  const chain = ["Drafted", "Sent", "Replied", "Paid"];
  return (
    <Chrome path="agent">
      <div className="grid h-full grid-cols-2 gap-4">
        <div className="border-[1.5px] border-ok bg-card p-4"><div className="text-[10px] font-semibold uppercase tracking-widest text-ok">Recovered by agent</div><div className="font-mono text-4xl font-semibold">{rs(count(11500, 16500, l / 1500))}</div><div className="mt-1 text-xs text-ink-soft">+ Rs 5,000 from Tariq Mehmood</div><div className="mt-3 flex gap-1">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="tz-coin grid size-7 place-items-center rounded-full border-2 border-ink bg-[#E2A93B] text-[9px] font-extrabold" style={{ animationDelay: `${i * 0.18}s` }}>Rs</span>)}</div></div>
        <div className="text-xs"><div className="font-bold uppercase tracking-wide text-ink-soft">Today</div><div className="mt-2 border-l-2 border-rule pl-3"><b>Tariq Mehmood paid Rs 5,000</b><div className="mt-1 flex flex-wrap items-center gap-1">{chain.map((c, i) => <span key={c} className={cn("border px-1.5 py-0.5 text-[10px] transition-all", l > 500 + i * 500 ? (i === 3 ? "border-ok bg-ok text-cream" : "border-ink bg-ink text-cream") : "border-rule text-rule")}>{c}</span>)}</div></div></div>
      </div>
    </Chrome>
  );
}

export function ProductVideo() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [scale, setScale] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const total = SCENE * scenes.length;

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now(), id = 0;
    const tick = (now: number) => { setT((p) => { const n = p + (now - last); return n >= total ? 0 : n; }); last = now; id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, total]);

  if (DEMO_VIDEO_URL) return <div className="aspect-video border-[1.5px] border-ink"><iframe className="size-full" src={DEMO_VIDEO_URL} title="Tagaza product demo" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>;

  const idx = Math.min(scenes.length - 1, Math.floor(t / SCENE));
  const l = t - idx * SCENE;
  const seek = (i: number) => { setT(i * SCENE); setStarted(true); setPlaying(true); };
  const Scene = [SceneDesk, SceneQuick, SceneAgent, ScenePhone, SceneResult][idx];

  return (
    <div>
      <div className="relative overflow-hidden border-[1.5px] border-ink bg-ink shadow-[8px_8px_0_0_#D2381F]" role="region" aria-label="Product walkthrough video">
        <div ref={box} className="relative aspect-video w-full">
          <div key={idx} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}><Scene l={l} /></div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent px-4 pb-3 pt-10 text-cream"><p className="text-sm font-bold sm:text-base">{idx + 1}. {scenes[idx].title}</p><p className="text-xs text-cream/80 sm:text-sm">{scenes[idx].caption}</p></div>
          {!started && <button onClick={() => { setStarted(true); setPlaying(true); }} className="absolute inset-0 grid place-items-center bg-ink/75" aria-label="Play product tour"><span className="flex items-center gap-3 bg-vermilion px-5 py-3 font-bold text-cream"><Play className="size-5 fill-current" aria-hidden /> Watch the 23-second tour</span></button>}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button onClick={() => { setStarted(true); setPlaying((p) => !p); }} className="grid size-10 place-items-center border-[1.5px] border-ink hover:bg-paper" aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
        <button onClick={() => { setT(0); setPlaying(true); setStarted(true); }} className="grid size-10 place-items-center border-[1.5px] border-ink hover:bg-paper" aria-label="Restart"><RotateCcw className="size-4" /></button>
        <div className="grid flex-1 grid-cols-5 gap-1.5">{scenes.map((s, i) => (
          <button key={s.title} onClick={() => seek(i)} aria-label={`Go to: ${s.title}`} aria-current={i === idx} className="text-left">
            <span className="block h-1.5 bg-rule"><span className="block h-full bg-vermilion" style={{ width: i < idx ? "100%" : i === idx ? `${(l / SCENE) * 100}%` : "0%" }} /></span>
            <span className={cn("mt-1 hidden text-xs sm:block", i === idx ? "font-bold" : "text-ink-soft")}>{s.title}</span>
          </button>))}</div>
      </div>
    </div>
  );
}
