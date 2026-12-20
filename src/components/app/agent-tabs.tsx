"use client";
import { useEffect, useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { explainEmptyRun } from "@/lib/agent";
import { rs } from "@/lib/money";
import { useLedger } from "@/store/ledger";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ApprovalCard } from "@/components/app/approval-card";
import { ActivityTimeline } from "@/components/app/activity-timeline";
import type { ReplyReading } from "@/types";

const intentStyle = { promise: "border-ok text-ok", dispute: "border-warn text-warn", paid: "border-ok text-ok", other: "border-rule text-ink-soft" } as const;
const intentLabel = { promise: "Promise to pay", dispute: "Disputes the amount", paid: "Says they paid", other: "No action needed" } as const;
const sel = "h-11 w-full border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
const samples = ["Friday ko de dunga bhai", "3500 wala hisab ghalat hai", "Easypaisa kar diya 4500"];

function ReplyLogger() {
  const people = useLedger((s) => s.people);
  const { interpretReply, applyReply, recordPayment } = useLedger();
  const [personId, setPersonId] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState<ReplyReading | null>(null);
  const [recordPay, setRecordPay] = useState(true);

  async function read() {
    if (!personId) return void toast.error("Choose who replied.");
    if (text.trim().length < 2) return void toast.error("Paste what they wrote.");
    setBusy(true); setReading(null);
    const r = await interpretReply(personId, text.trim());
    setBusy(false);
    if (!r) return void toast.error("Couldn't read that reply. Try again.");
    setReading(r); setRecordPay(true);
  }
  function save() {
    if (!reading) return;
    const msg = applyReply(personId, text.trim(), reading);
    if (reading.intent === "paid" && reading.paidAmount && recordPay) {
      const p = recordPayment(personId, reading.paidAmount, "cash");
      if (!p.ok) toast.error(p.error); else toast.success(p.message);
    }
    toast.success(msg || "Saved.");
    setReading(null); setText("");
  }

  return (
    <div className="mb-5 border-[1.5px] border-ink bg-card p-4">
      <h3 className="font-bold">Log a customer reply</h3>
      <p className="mb-3 text-sm text-ink-soft">Paste what they wrote on WhatsApp. The agent reads it and changes what it does next. Nothing is saved until you confirm.</p>
      <div className="grid gap-3 sm:grid-cols-[14rem_1fr]">
        <div className="space-y-1.5"><Label htmlFor="rp">Who replied</Label>
          <select id="rp" className={sel} value={personId} onChange={(e) => { setPersonId(e.target.value); setReading(null); }}><option value="">Choose…</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="space-y-1.5"><Label htmlFor="rt">Their message</Label>
          <Textarea id="rt" value={text} onChange={(e) => { setText(e.target.value); setReading(null); }} placeholder="Friday ko de dunga bhai" maxLength={500} className="min-h-16 bg-cream" /></div>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">{samples.map((x) => <button key={x} type="button" onClick={() => { setText(x); setReading(null); }} className="rounded-sm border border-rule bg-card px-2.5 py-1 text-xs text-ink-soft hover:border-ink">{x}</button>)}</div>
      <Button className="mt-3" onClick={read} disabled={busy}><Sparkles className="size-4" aria-hidden /> {busy ? "Reading…" : "Read this reply"}</Button>

      {reading && (
        <div role="status" className="mt-4 border-[1.5px] border-ink bg-paper p-3">
          <div className="flex flex-wrap items-center gap-2"><Badge variant="outline" className={intentStyle[reading.intent]}>{intentLabel[reading.intent]}</Badge><span className="font-mono text-[11px] uppercase tracking-wide text-ink-soft">{reading.source === "ai" ? "Read by AI" : "Read by rules"}</span></div>
          <p className="mt-2 text-sm">{reading.summary}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-ink-soft">
            {reading.intent === "promise" && <li>Holds reminders until the day after {reading.promiseDate}, then follows up if still unpaid.</li>}
            {reading.intent === "dispute" && <li>{reading.disputedAmount ? `Marks ${rs(reading.disputedAmount)} as disputed so reminders skip it.` : "No amount found, so the ledger is left as it is."}</li>}
            {reading.intent === "paid" && <li>{reading.paidAmount ? `Found ${rs(reading.paidAmount)}.` : "No amount found. Record the payment yourself from their page."}</li>}
            {reading.intent !== "other" && <li>Dismisses any reminder already waiting for them.</li>}
          </ul>
          {reading.intent === "paid" && reading.paidAmount && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={recordPay} onChange={(e) => setRecordPay(e.target.checked)} /> Also record {rs(reading.paidAmount)} as received (cash)</label>}
          <div className="mt-3 flex gap-2"><Button onClick={save}>Save and apply</Button><Button variant="outline" onClick={() => setReading(null)}>Discard</Button></div>
        </div>
      )}
    </div>
  );
}

export function AgentTabs() {
  const { actions, replies, activity, people, runAgent, polishing, workspace } = useLedger();
  const [running, setRunning] = useState(false);
  const [ai, setAi] = useState<{ ai: boolean; model: string | null } | null>(null);
  useEffect(() => { fetch("/api/agent/status").then((r) => r.json()).then(setAi).catch(() => setAi(null)); }, []);
  const who = (id: string) => people.find((p) => p.id === id)!;
  const pending = actions.filter((a) => a.status === "pending");
  const isReady = (tone: string) => workspace.agentMode === "auto_all" || (workspace.agentMode === "auto_polite" && tone === "polite");
  const ready = pending.filter((a) => isReady(a.tone));
  const review = pending.filter((a) => !isReady(a.tone));

  function run() {
    setRunning(true);
    setTimeout(() => {
      const n = runAgent();
      setRunning(false);
      if (n) toast.success(`Agent drafted ${n} new reminder${n === 1 ? "" : "s"}. Review them under "Needs your OK".`);
      else toast.info(explainEmptyRun(useLedger.getState()), { duration: 8000 });
    }, 600);
  }
  const card = (a: (typeof pending)[number], r: boolean) => <ApprovalCard key={`${a.id}-${a.source}`} action={a} person={who(a.personId)} ready={r} polishing={polishing.includes(a.id)} />;

  return (
    <Tabs defaultValue="approve">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList aria-label="Agent sections">
          <TabsTrigger value="approve">Needs your OK ({pending.length})</TabsTrigger>
          <TabsTrigger value="replies">Replies ({replies.length})</TabsTrigger>
          <TabsTrigger value="log">Activity log</TabsTrigger>
        </TabsList>
        <Button variant="outline" onClick={run} disabled={running}><Play className="size-4" aria-hidden /> {running ? "Running…" : "Run agent now"}</Button>
      </div>
      <p className="mt-3 text-xs text-ink-soft">
        {ai === null ? "" : ai.ai ? `Messages are written by AI (${ai.model}) and checked before you see them.` : "Messages use built-in templates. Add an AI key on the server to get natural, personal wording."} The agent also runs every morning by itself. Nothing is sent without your tap.
      </p>

      <TabsContent value="approve" className="mt-4 space-y-4">
        {pending.length === 0 && <div className="border-[1.5px] border-dashed border-ink p-8 text-center"><p className="font-semibold">Nothing needs you right now.</p><p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">The agent drafts a reminder for anyone who is overdue or due within 3 days. Add an udhaar with a due date, then press &ldquo;Run agent now&rdquo;. You approve every message before it is sent.</p></div>}
        {ready.length > 0 && <h3 className="font-mono text-xs uppercase tracking-widest text-ok">Ready to send ({ready.length})</h3>}
        {ready.map((a) => card(a, true))}
        {review.length > 0 && <h3 className="font-mono text-xs uppercase tracking-widest text-vermilion-deep">Review first ({review.length})</h3>}
        {review.map((a) => card(a, false))}
      </TabsContent>

      <TabsContent value="replies" className="mt-4">
        <ReplyLogger />
        {replies.length === 0 && <p className="border-[1.5px] border-dashed border-ink p-6 text-center text-sm text-ink-soft">No replies logged yet.</p>}
        <ul className="divide-y divide-rule border-y-[1.5px] border-ink">
          {replies.map((r) => (
            <li key={r.id} className="py-3">
              <div className="flex items-center justify-between gap-2"><span className="font-semibold">{who(r.personId)?.name}</span><Badge variant="outline" className={intentStyle[r.intent]}>{r.intent}</Badge></div>
              <p className="mt-1 text-sm">“{r.text}”</p>
              <p className="text-sm text-ink-soft">{r.summary}</p>
            </li>
          ))}
        </ul>
      </TabsContent>

      <TabsContent value="log" className="mt-4"><ActivityTimeline items={activity} people={people} /></TabsContent>
    </Tabs>
  );
}
