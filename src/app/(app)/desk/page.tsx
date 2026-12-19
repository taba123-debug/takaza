"use client";
import Link from "next/link";
import { useMemo } from "react";
import { format } from "date-fns";
import { ArrowRight } from "lucide-react";
import { AgeingBars } from "@/components/app/ageing-bars";
import { AvatarChip } from "@/components/app/avatar-chip";
import { StatTile } from "@/components/app/stat-tile";
import { WeeklyChart } from "@/components/app/weekly-chart";
import { buttonVariants } from "@/components/ui/button";
import { EmptyLedgerIllustration } from "@/components/illustrations/ledger";
import { deskStats } from "@/lib/derive";
import { rs } from "@/lib/money";
import { useLedger } from "@/store/ledger";

export default function DeskPage() {
  const { workspace: ws, people, entries, payments, actions, activity } = useLedger();
  const stats = useMemo(() => deskStats(people, entries, payments, activity), [people, entries, payments, activity]);
  const pending = actions.filter((a) => a.status === "pending");
  const who = (id: string) => people.find((p) => p.id === id)?.name ?? "";
  const hour = new Date().getHours();

  return (
    <div className="space-y-8">
      <section className="grid overflow-hidden bg-ink text-cream md:grid-cols-[1.2fr_1fr]">
        <div className="p-6 sm:p-8">
          <p className="font-mono text-xs text-cream/60">{format(new Date(), "EEEE d MMMM")} · {ws.name}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{hour < 12 ? "Good morning." : hour < 18 ? "Good afternoon." : "Good evening."}</h1>
          <div className="mt-5 flex items-end gap-6">
            <div><div className="text-xs uppercase tracking-widest text-cream/60">Total outstanding</div><div className="font-mono text-4xl font-semibold sm:text-5xl">{rs(stats.total)}</div><div className="text-sm text-cream/60">{stats.owingCount} people owe you</div></div>
            <div className="text-center"><div className="relative grid size-16 place-items-center rounded-full" style={{ background: `conic-gradient(#D2381F ${stats.health * 3.6}deg, rgba(251,246,234,.15) 0)` }}><div className="grid size-12 place-items-center rounded-full bg-ink font-mono text-sm font-semibold">{stats.health}</div></div><div className="mt-1 text-[11px] text-cream/60">Health</div></div>
          </div>
          <p className="mt-5 max-w-md text-cream/75">{pending.length ? `${pending.length} drafts need your OK. Nothing goes out until you approve.` : "You’re all caught up. Run the agent to check for new dues."}</p>
          <Link href="/agent" className={buttonVariants({ className: "mt-4" })}>{pending.length ? `Review ${pending.length} drafts` : "Open agent"} <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
        <div className="border-t border-cream/15 p-6 sm:p-8 md:border-l md:border-t-0">
          <div className="text-xs uppercase tracking-widest text-cream/60">Recovered by agent</div>
          <div className="font-mono text-3xl font-semibold">{rs(stats.recovered)}</div>
          <div className="mt-3"><WeeklyChart values={stats.weekly} /></div>
        </div>
      </section>

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Collected" value={rs(stats.collected)} hint="Cash, JazzCash, Easypaisa, bank" />
        <StatTile label="Overdue" value={String(stats.overdueCount)} hint="People past their due date" />
        <StatTile label="People" value={String(people.length)} hint={`of ${ws.personLimit} on free plan`} />
        <StatTile label="Drafts waiting" value={String(pending.length)} hint="Need your approval" />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-bold">Needs you today</h2>
          <p className="mb-3 text-sm text-ink-soft">The agent drafted these.</p>
          {pending.length === 0 ? (
            <div className="border-[1.5px] border-dashed border-ink p-6 text-center"><EmptyLedgerIllustration className="mx-auto w-40" /><p className="mt-2 font-semibold">Nothing waiting.</p><Link href="/agent" className="text-sm underline">Run the agent</Link></div>
          ) : (
            <ul className="divide-y divide-rule border-y-[1.5px] border-ink">
              {pending.map((a) => (
                <li key={a.id}>
                  <Link href="/agent" className="flex items-center gap-3 px-1 py-3 hover:bg-paper">
                    <AvatarChip name={who(a.personId)} />
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{who(a.personId)} <span className="ml-1 font-mono text-xs text-vermilion-deep">{a.tone} draft</span></span><span className="block truncate text-sm text-ink-soft">{a.headline}</span></span>
                    <span className="text-right font-mono text-sm">{rs(a.amount)}<br /><span className="text-xs text-ink-soft">{a.daysLate ? `${a.daysLate}d late` : "due soon"}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="text-lg font-bold">How old is the debt?</h2>
          <p className="mb-3 text-sm text-ink-soft">Older debt is harder to recover. The agent leans harder on it.</p>
          <AgeingBars buckets={stats.buckets} />
        </section>
      </div>
    </div>
  );
}
