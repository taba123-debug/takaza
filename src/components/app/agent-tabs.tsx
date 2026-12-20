"use client";
import { useState } from "react";
import { Play } from "lucide-react";
import { toast } from "sonner";
import { explainEmptyRun } from "@/lib/agent";
import { useLedger } from "@/store/ledger";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApprovalCard } from "@/components/app/approval-card";
import { ActivityTimeline } from "@/components/app/activity-timeline";

const intentStyle = { promise: "border-ok text-ok", dispute: "border-warn text-warn", paid: "border-ok text-ok", other: "border-rule text-ink-soft" } as const;

export function AgentTabs() {
  const { actions, replies, activity, people, runAgent } = useLedger();
  const [running, setRunning] = useState(false);
  const who = (id: string) => people.find((p) => p.id === id)!;
  const pending = actions.filter((a) => a.status === "pending");

  function run() {
    setRunning(true);
    setTimeout(() => {
      const n = runAgent();
      setRunning(false);
      if (n) toast.success(`Agent drafted ${n} new reminder${n === 1 ? "" : "s"}. Review them under "Needs your OK".`);
      else toast.info(explainEmptyRun(useLedger.getState()), { duration: 8000 });
    }, 1100);
  }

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

      <TabsContent value="approve" className="mt-4 space-y-4">
        {pending.length === 0 && <div className="border-[1.5px] border-dashed border-ink p-8 text-center"><p className="font-semibold">Nothing needs you right now.</p><p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">The agent drafts a reminder for anyone who is overdue or due within 3 days. Add an udhaar with a due date, then press &ldquo;Run agent now&rdquo;. You approve every message before it is sent.</p></div>}
        {pending.map((a) => <ApprovalCard key={a.id} action={a} person={who(a.personId)} />)}
      </TabsContent>

      <TabsContent value="replies" className="mt-4">
        <ul className="divide-y divide-rule border-y-[1.5px] border-ink">
          {replies.map((r) => (
            <li key={r.id} className="py-3">
              <div className="flex items-center justify-between gap-2"><span className="font-semibold">{who(r.personId).name}</span><Badge variant="outline" className={intentStyle[r.intent]}>{r.intent}</Badge></div>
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
