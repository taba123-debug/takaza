"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Mic, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseQuickAdd } from "@/lib/parser";
import { rs } from "@/lib/money";
import { useLedger } from "@/store/ledger";
import type { ParsedEntry } from "@/types";

const examples = ["Ali ko 500 udhaar, Friday tak", "Hamza fees 3000 mil gayi", "Tariq ne 300 de diye"];

type State = { s: "idle" } | { s: "confirm"; entry: ParsedEntry } | { s: "saved"; entry: ParsedEntry } | { s: "more"; reason: string };

export function QuickAddBar() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ s: "idle" });
  const canListen = useSyncExternalStore(
    () => () => {},
    () => { const w = window as any; return !!(w.SpeechRecognition || w.webkitSpeechRecognition); }, // eslint-disable-line @typescript-eslint/no-explicit-any
    () => false,
  );
  const [listening, setListening] = useState(false);
  const rec = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

  function listen() {
    const w = window as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { rec.current?.stop(); return; }
    const r = new SR();
    r.lang = "en-IN"; // transcribes spoken Roman Urdu best; Urdu script is not parsed yet
    r.onresult = (e: any) => { setText(e.results[0][0].transcript); setState({ s: "idle" }); }; // eslint-disable-line @typescript-eslint/no-explicit-any
    r.onend = () => setListening(false);
    r.onerror = () => { setListening(false); toast.error("Couldn't hear that. Try again or type it."); };
    rec.current = r; setListening(true); r.start();
  }

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const r = parseQuickAdd(text);
    setState(r.ok ? { s: "confirm", entry: r.entry } : { s: "more", reason: r.reason });
  }
  const addFromParsed = useLedger((st) => st.addFromParsed);
  function save(entry: ParsedEntry) {
    // TODO(backend): POST /api/entries
    const r = addFromParsed(entry);
    if (!r.ok) { toast.error(r.error); setState({ s: "more", reason: r.error }); return; }
    setState({ s: "saved", entry });
    setText("");
    toast.success(r.message);
  }

  return (
    <section aria-label="Quick add" className="border-b border-rule bg-paper">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <form onSubmit={submit} className="flex gap-2">
          <label htmlFor="qa" className="sr-only">Tell the agent</label>
          <Input id="qa" value={text} onChange={(e) => { setText(e.target.value); if (state.s !== "idle") setState({ s: "idle" }); }}
            placeholder="Tell the agent: Ali ko 500 udhaar, Friday tak" className="h-11 bg-card" />
          {canListen && <Button type="button" variant="outline" onClick={listen} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Speak your entry"} className={`h-11 shrink-0 ${listening ? "border-vermilion text-vermilion" : ""}`}><Mic className="size-4" aria-hidden /></Button>}
          <Button type="submit" className="h-11 shrink-0"><Sparkles className="size-4" aria-hidden /> <span className="hidden sm:inline">Tell agent</span><span className="sm:hidden">Go</span></Button>
        </form>

        {state.s === "idle" && (
          <div className="mt-2 flex flex-wrap gap-2">
            {examples.map((x) => (
              <button key={x} type="button" onClick={() => setText(x)} className="rounded-sm border border-rule bg-card px-2.5 py-1 text-xs text-ink-soft hover:border-ink">{x}</button>
            ))}
          </div>
        )}

        {state.s === "confirm" && (
          <div role="status" className="mt-3 border-[1.5px] border-ink bg-card p-3">
            <p className="font-mono text-xs uppercase tracking-wide text-vermilion-deep">{state.entry.kind === "payment" ? "Payment detected" : "Agent understood. Check before it writes."}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
              <div><dt className="text-ink-soft">Name</dt><dd className="font-semibold">{state.entry.person}</dd></div>
              <div><dt className="text-ink-soft">Amount</dt><dd className="font-semibold font-mono">{rs(state.entry.amount)}</dd></div>
              <div><dt className="text-ink-soft">Entry</dt><dd className="font-semibold">{state.entry.kind === "payment" ? "Payment received" : "Udhaar given"}</dd></div>
              <div><dt className="text-ink-soft">Due</dt><dd className="font-semibold">{state.entry.dueDate ?? "—"}</dd></div>
            </dl>
            <div className="mt-3 flex gap-2">
              <Button onClick={() => save(state.entry)}>Write to register</Button>
              <Button variant="outline" onClick={() => setState({ s: "idle" })}>Edit</Button>
            </div>
          </div>
        )}

        {state.s === "saved" && (
          <p role="status" className="mt-3 text-sm font-semibold text-ok">Written to register. {state.entry.person}: {rs(state.entry.amount)}{state.entry.dueDate ? `, due ${state.entry.dueDate}` : ""}.</p>
        )}

        {state.s === "more" && (
          <p role="alert" className="mt-3 border-[1.5px] border-vermilion bg-card p-3 text-sm"><strong>Agent isn’t sure.</strong> {state.reason}</p>
        )}
      </div>
    </section>
  );
}
