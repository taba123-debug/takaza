"use client";
import { useMemo, useState } from "react";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import { Banknote, Bot, ChevronDown, MessageSquareReply, PencilLine, Send } from "lucide-react";
import { rs } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { ActivityItem, Person } from "@/types";

const kinds = {
  draft: { icon: Bot, label: "Drafts", color: "bg-paper text-ink" },
  sent: { icon: Send, label: "Sent", color: "bg-ink text-cream" },
  reply: { icon: MessageSquareReply, label: "Replies", color: "bg-warn text-cream" },
  payment: { icon: Banknote, label: "Payments", color: "bg-ok text-cream" },
  entry: { icon: PencilLine, label: "Entries", color: "bg-paper text-ink" },
} as const;

const dayLabel = (iso: string) => { const d = parseISO(iso); return isToday(d) ? "Today" : isYesterday(d) ? "Yesterday" : format(d, "EEEE d MMMM"); };

export function ActivityTimeline({ items, people }: { items: ActivityItem[]; people: Person[] }) {
  const [filter, setFilter] = useState<keyof typeof kinds | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const recovered = items.reduce((s, i) => s + (i.amount ?? 0), 0);
  const groups = useMemo(() => {
    const m = new Map<string, ActivityItem[]>();
    items.filter((i) => filter === "all" || i.kind === filter).sort((a, b) => b.at.localeCompare(a.at)).forEach((i) => m.set(i.at, [...(m.get(i.at) ?? []), i]));
    return [...m.entries()];
  }, [items, filter]);
  const name = (id?: string) => people.find((p) => p.id === id)?.name;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {[["Events", String(items.length)], ["Messages sent", String(items.filter((i) => i.kind === "sent").length)], ["Recovered", rs(recovered)]].map(([l, v]) => (
          <div key={l} className="border-[1.5px] border-ink bg-card p-3"><div className="text-xs uppercase tracking-wide text-ink-soft">{l}</div><div className="font-mono text-xl font-semibold">{v}</div></div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter activity">
        {(["all", ...Object.keys(kinds)] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k as typeof filter)} aria-pressed={filter === k} className={cn("border px-3 py-1.5 text-sm font-semibold", filter === k ? "border-ink bg-ink text-cream" : "border-rule hover:border-ink")}>{k === "all" ? "All" : kinds[k as keyof typeof kinds].label}</button>
        ))}
      </div>

      {groups.length === 0 && <p className="mt-6 border-[1.5px] border-dashed border-ink p-8 text-center text-ink-soft">No activity of this type yet.</p>}
      <div className="mt-6 space-y-8">
        {groups.map(([day, list]) => (
          <section key={day} aria-label={dayLabel(day)}>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-soft">{dayLabel(day)}</h3>
            <ol className="relative space-y-4 border-l-2 border-rule pl-6">
              {list.map((a) => {
                const K = kinds[a.kind]; const Icon = K.icon; const expandable = !!a.detail;
                return (
                  <li key={a.id} className="relative">
                    <span className={cn("absolute -left-[2.15rem] grid size-7 place-items-center rounded-full ring-4 ring-cream", K.color)}><Icon className="size-3.5" aria-hidden /></span>
                    <button type="button" disabled={!expandable} onClick={() => setOpen(open === a.id ? null : a.id)} aria-expanded={expandable ? open === a.id : undefined} className="flex w-full items-start justify-between gap-3 text-left">
                      <span>
                        <span className="block font-semibold">{a.text}</span>
                        {a.chain && (
                          <span className="mt-1 flex flex-wrap items-center gap-1 text-xs">
                            {a.chain.map((c, i) => <span key={c} className="flex items-center gap-1"><span className={cn("rounded-sm border px-1.5 py-0.5", i === a.chain!.length - 1 ? "border-ink bg-ink text-cream" : "border-rule text-ink-soft")}>{c}</span>{i < a.chain!.length - 1 && <span aria-hidden className="text-rule">→</span>}</span>)}
                          </span>
                        )}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {a.amount ? <span className="font-mono text-sm font-semibold text-ok">+{rs(a.amount)}</span> : null}
                        {expandable && <ChevronDown className={cn("size-4 text-ink-soft transition-transform", open === a.id && "rotate-180")} aria-hidden />}
                      </span>
                    </button>
                    {open === a.id && a.detail && <p className="mt-2 border-l-2 border-vermilion bg-paper p-3 text-sm">{a.detail}{name(a.personId) && <span className="mt-1 block text-xs text-ink-soft">To {name(a.personId)}</span>}</p>}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
