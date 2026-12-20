"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { isDemoEmail, logout } from "@/lib/auth";
import { useLedger } from "@/store/ledger";
import type { AgentMode } from "@/types";

const modes: { v: AgentMode; t: string; d: string }[] = [
  { v: "ask_all", t: "Ask me for everything", d: "Every draft waits for your OK." },
  { v: "auto_polite", t: "Auto-draft polite, ask for firm", d: "Polite reminders are ready to send. Firm and final need your OK." },
  { v: "auto_all", t: "Auto-draft everything", d: "All drafts are prepared. You still tap send." },
];

export function SettingsForm() {
  const ws = useLedger((s) => s.workspace);
  const { setAgentMode, setBusinessName, resetDemo } = useLedger();
  const email = useLedger((s) => s.user?.email);
  const demo = useLedger((s) => isDemoEmail(s.user?.email));
  const [mode, setMode] = useState<AgentMode>(ws.agentMode);
  const [name, setName] = useState(ws.name);
  return (
    <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); setAgentMode(mode); setBusinessName(name.trim() || ws.name); toast.success("Settings saved"); }}>
      <fieldset>
        <legend className="mb-2 font-bold">How free is the agent?</legend>
        <RadioGroup value={mode} onValueChange={(v) => setMode(v as AgentMode)} className="gap-2">
          {modes.map((m) => (
            <Label key={m.v} htmlFor={m.v} className="flex cursor-pointer items-start gap-3 border-[1.5px] border-ink bg-card p-3 has-[[data-checked]]:bg-paper">
              <RadioGroupItem id={m.v} value={m.v} className="mt-1" />
              <span><span className="block font-semibold">{m.t}</span><span className="block text-sm font-normal text-ink-soft">{m.d}</span></span>
            </Label>
          ))}
        </RadioGroup>
      </fieldset>
      <div className="space-y-2"><Label htmlFor="biz">Business name</Label><Input id="biz" value={name} onChange={(e) => setName(e.target.value)} className="bg-card" /></div>
      <div className="flex flex-wrap gap-2"><Button type="submit">Save changes</Button>{demo && <Button type="button" variant="outline" onClick={async () => { await resetDemo(); toast.success("Demo data restored"); }}>Reset demo data</Button>}</div>
      <div className="border-t-[1.5px] border-ink pt-6">
        <h2 className="font-bold">Account</h2>
        <p className="mb-3 text-sm text-ink-soft">Signed in as {email}</p>
        <Button type="button" variant="outline" onClick={() => void logout()}>Log out</Button>
      </div>
    </form>
  );
}
