"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLedger } from "@/store/ledger";
import { cn } from "@/lib/utils";
import type { AgentMode } from "@/types";

const modes: [AgentMode, string, string][] = [["ask_all", "Ask me for everything", "Every draft waits for your OK."], ["auto_polite", "Auto-draft polite, ask for firm", "Recommended."], ["auto_all", "Auto-draft everything", "You still tap send."]];

export default function Page() {
  const router = useRouter();
  const setAgentMode = useLedger((s) => s.setAgentMode);
  const [mode, setMode] = useState<AgentMode>("auto_polite");
  return (
    <>
      <p className="font-mono text-sm text-vermilion-deep">Step 3 of 3</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">How free should the agent be?</h1>
      <ul className="mt-6 space-y-3" role="radiogroup" aria-label="Agent mode">
        {modes.map(([k, t, d]) => (
          <li key={k}><button type="button" role="radio" aria-checked={mode === k} onClick={() => setMode(k)} className={cn("block w-full border-[1.5px] border-ink p-4 text-left", mode === k ? "bg-paper shadow-[4px_4px_0_0_#D2381F]" : "bg-card")}><span className="block font-bold">{t}</span><span className="text-sm text-ink-soft">{d}</span></button></li>
        ))}
      </ul>
      <Button size="lg" className="mt-6" onClick={() => { setAgentMode(mode); router.push("/desk"); }}>Go to my desk</Button>
    </>
  );
}
