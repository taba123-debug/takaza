"use client";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PlanMeter } from "@/components/app/plan-meter";
import { useLedger } from "@/store/ledger";
import { cn } from "@/lib/utils";

const plans = [
  { name: "Free", price: "Rs 0", perks: ["Up to 10 people", "AI-written reminders + WhatsApp links", "Reply reading + promise tracking", "Quick-add and daily agent run"], current: true },
  { name: "Pro", price: "Rs 999 / month", perks: ["Unlimited people", "Email sending", "Recovery analytics", "Priority support"], current: false },
];

export default function PlansPage() {
  const ws = useLedger((s) => s.workspace);
  const people = useLedger((s) => s.people);
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Plans and usage</h1>
      <div className="my-5 max-w-md"><PlanMeter used={people.length} limit={ws.personLimit} /></div>
      <div className="grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <section key={p.name} className={cn("border-[1.5px] border-ink bg-card p-5", p.current && "bg-paper")}>
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="font-mono text-2xl font-semibold">{p.price}</p>
            <ul className="my-4 space-y-1.5 text-sm">{p.perks.map((x) => <li key={x} className="flex gap-2"><Check className="size-4 text-ok" aria-hidden />{x}</li>)}</ul>
            {p.current ? <span className="text-sm font-semibold text-ink-soft">Your current plan</span> : <span className={buttonVariants({ variant: "outline" })} aria-disabled>Coming soon</span>}
          </section>
        ))}
      </div>
    </div>
  );
}
