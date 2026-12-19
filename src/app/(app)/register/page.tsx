"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { AddEntryDialog, AddPersonDialog } from "@/components/app/dialogs";
import { AvatarChip } from "@/components/app/avatar-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyLedgerIllustration } from "@/components/illustrations/ledger";
import { personSummary } from "@/lib/derive";
import { rs } from "@/lib/money";
import { useLedger } from "@/store/ledger";

export default function RegisterPage() {
  const { people, entries, payments, workspace: ws } = useLedger();
  const [q, setQ] = useState("");
  const [addP, setAddP] = useState(false);
  const [addE, setAddE] = useState(false);
  const sums = useMemo(() => people.map((p) => personSummary(p, entries, payments)).sort((a, b) => b.daysLate - a.daysLate || b.owed - a.owed), [people, entries, payments]);
  const shown = sums.filter((s) => s.person.name.toLowerCase().includes(q.toLowerCase()));
  const atLimit = people.length >= ws.personLimit;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-extrabold tracking-tight">Register</h1><p className="text-sm text-ink-soft">{people.length} of {ws.personLimit} people on the free plan.</p></div>
        <div className="flex gap-2"><Button variant="outline" onClick={() => setAddE(true)} disabled={!people.length}>New udhaar</Button><Button onClick={() => setAddP(true)} disabled={atLimit}><Plus className="size-4" aria-hidden /> Add person</Button></div>
      </div>
      {atLimit && <p role="status" className="mt-4 border-[1.5px] border-vermilion bg-card p-3 text-sm">You’ve reached the free limit. <Link href="/plans" className="font-semibold underline">See plans</Link></p>}

      {people.length === 0 ? (
        <div className="mt-8 border-[1.5px] border-dashed border-ink p-10 text-center"><EmptyLedgerIllustration className="mx-auto w-52" /><p className="mt-3 font-bold">Your register is empty.</p><p className="mt-1 text-sm text-ink-soft">Type “Ali ko 500 udhaar” in the bar above, or add a person.</p></div>
      ) : (
        <>
          <div className="relative mt-5 max-w-sm"><Search className="absolute left-3 top-3 size-4 text-ink-soft" aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people" aria-label="Search people" className="h-10 bg-card pl-9" /></div>
          <ul className="mt-4 divide-y divide-rule border-y-[1.5px] border-ink">
            {shown.map(({ person, owed, daysLate, disputed }) => (
              <li key={person.id}>
                <Link href={`/register/${person.id}`} className="flex min-h-16 items-center gap-3 px-1 py-3 hover:bg-paper">
                  <AvatarChip name={person.name} />
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{person.name}</span>
                    <span className="mt-0.5 flex flex-wrap gap-1.5">
                      {disputed > 0 && <Badge variant="outline" className="border-warn text-warn">Disputes {rs(disputed)}</Badge>}
                      {daysLate > 0 && owed > 0 && <Badge variant="outline" className="border-vermilion text-vermilion-deep">{daysLate} days late</Badge>}
                      {owed === 0 && <Badge variant="outline" className="border-ok text-ok">Settled</Badge>}
                    </span></span>
                  <span className="font-mono font-semibold">{rs(owed)}</span>
                </Link>
              </li>
            ))}
            {shown.length === 0 && <li className="p-6 text-center text-sm text-ink-soft">No one matches “{q}”.</li>}
          </ul>
        </>
      )}
      <AddPersonDialog open={addP} onOpenChange={setAddP} />
      <AddEntryDialog open={addE} onOpenChange={setAddE} />
    </div>
  );
}
