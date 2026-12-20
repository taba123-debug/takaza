"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { rs } from "@/lib/money";
import { whatsappLink } from "@/lib/channels/whatsapp";
import { mailtoLink } from "@/lib/channels/email";
import { useLedger } from "@/store/ledger";
import { AvatarChip } from "@/components/app/avatar-chip";
import type { AgentAction, Person, Tone } from "@/types";

export function ApprovalCard({ action, person, ready = false, polishing = false }: { action: AgentAction; person: Person; ready?: boolean; polishing?: boolean }) {
  const [tone, setTone] = useState<Tone>(action.tone);
  const [texts, setTexts] = useState(action.draft);
  const approve = useLedger((st) => st.approveAction);
  const skip = useLedger((st) => st.skipAction);
  const setPhone = useLedger((st) => st.setPersonPhone);
  const [phone, setPhoneText] = useState("");
  const [phoneErr, setPhoneErr] = useState("");
  const first = person.name.split(" ")[0];
  function savePhone() {
    const r = setPhone(person.id, phone);
    if (r.ok) { setPhoneErr(""); toast.success(`${first}'s number saved`); } else setPhoneErr(r.error);
  }
  const text = texts[tone];

  return (
    <article className="border-[1.5px] border-ink bg-card p-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-3"><AvatarChip name={person.name} /><h3 className="text-lg font-bold">{person.name}</h3>
            <span className={`rounded-sm border px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide ${ready ? "border-ok text-ok" : "border-vermilion text-vermilion-deep"}`}>{ready ? "Ready to send" : "Review first"}</span>
            <span className="rounded-sm border border-rule px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-ink-soft">{polishing ? "AI is writing…" : action.source === "ai" ? "AI-written" : "Template"}</span>
          </div>
          <p className="text-sm text-ink-soft">{action.daysLate ? `${action.daysLate} days late. ` : ""}{action.headline}</p>
        </div>
        <div className="font-mono text-xl font-semibold">{rs(action.amount)}</div>
      </header>

      <details className="mt-3 border-y border-rule py-2 text-sm">
        <summary className="cursor-pointer font-semibold">How the agent decided</summary>
        <ol className="mt-2 space-y-1.5">
          {action.reasoning.map((r, i) => (
            <li key={r.step} className="flex gap-2"><span className="font-mono text-vermilion-deep">{i + 1}</span><span><strong>{r.step}.</strong> {r.detail}</span></li>
          ))}
        </ol>
      </details>

      <div className="mt-4">
        <Tabs value={tone} onValueChange={(v) => setTone(v as Tone)}>
          <TabsList aria-label="Tone">
            <TabsTrigger value="polite">Polite</TabsTrigger>
            <TabsTrigger value="firm">Firm</TabsTrigger>
            <TabsTrigger value="final">Final</TabsTrigger>
          </TabsList>
        </Tabs>
        <label className="sr-only" htmlFor={`m-${action.id}`}>Message</label>
        <Textarea id={`m-${action.id}`} value={text} onChange={(e) => setTexts({ ...texts, [tone]: e.target.value })} className="mt-2 min-h-24 bg-cream" />
        <p className="mt-1 text-xs text-ink-soft">Roman Urdu. Edit the text before you send.</p>
      </div>

      <div className="mt-3 max-w-sm rounded-md bg-[#DCF8C6] p-3 text-sm shadow-sm" aria-label="WhatsApp preview">
        {text}<div className="mt-1 text-right text-[11px] text-ink-soft">9:12 AM ✓✓</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {person.phone ? (
          <a href={whatsappLink(person.phone, text)} target="_blank" rel="noreferrer" onClick={() => { approve(action.id, "whatsapp", text); toast.success(`Sent to ${person.name}. Logged in activity.`); }} className={buttonVariants()}>Approve · send on WhatsApp</a>
        ) : (
          <div className="w-full border-[1.5px] border-dashed border-ink bg-paper p-3">
            <label htmlFor={`ph-${action.id}`} className="text-sm font-semibold">Add {first}&apos;s WhatsApp number to send</label>
            <div className="mt-2 flex gap-2">
              <Input id={`ph-${action.id}`} inputMode="tel" placeholder="0300 1234567" value={phone} onChange={(e) => { setPhoneText(e.target.value); setPhoneErr(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); savePhone(); } }} className="h-10 bg-card" aria-invalid={!!phoneErr} />
              <Button type="button" onClick={savePhone}>Save number</Button>
            </div>
            {phoneErr && <p role="alert" className="mt-1 text-sm text-vermilion-deep">{phoneErr}</p>}
          </div>
        )}
        <a href={mailtoLink(person.email, "Payment reminder", text)} onClick={() => { approve(action.id, "email", text); toast.success("Email draft opened. Logged."); }} className={buttonVariants({ variant: "outline" })}>Send by email</a>
        <Button variant="ghost" onClick={() => { skip(action.id); toast("Skipped. The agent asks again tomorrow."); }}>Skip today</Button>
      </div>
      <p className="mt-2 text-xs text-ink-soft">If you do nothing, nothing is sent.</p>
    </article>
  );
}
