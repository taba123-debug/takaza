"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AddEntryDialog, PaymentDialog } from "@/components/app/dialogs";
import { AvatarChip } from "@/components/app/avatar-chip";
import { Button } from "@/components/ui/button";
import { daysLate as lateOf, fmtDay } from "@/lib/dates";
import { outstanding, personSummary } from "@/lib/derive";
import { whatsappLink } from "@/lib/channels/whatsapp";
import { rs } from "@/lib/money";
import { useLedger } from "@/store/ledger";

export default function PersonPage() {
  const { personId } = useParams<{ personId: string }>();
  const { people, entries, payments } = useLedger();
  const [pay, setPay] = useState(false);
  const [add, setAdd] = useState(false);
  const person = people.find((p) => p.id === personId);
  const sum = useMemo(() => (person ? personSummary(person, entries, payments) : null), [person, entries, payments]);

  if (!person || !sum) return <div className="py-16 text-center"><p className="font-bold">Person not found.</p><Link href="/register" className="underline">Back to register</Link></div>;

  const rows = [
    ...entries.filter((e) => e.personId === personId).map((e) => ({ id: e.id, date: e.createdAt, label: e.note ?? "Udhaar given", debit: e.amount, credit: 0, sub: `Due ${fmtDay(e.dueDate)}${lateOf(e.dueDate) && outstanding(e, payments) ? ` · ${lateOf(e.dueDate)} days late` : ""}` })),
    ...payments.filter((p) => p.personId === personId).map((p) => ({ id: p.id, date: p.paidAt, label: `Payment (${p.method})`, debit: 0, credit: p.amount, sub: "" })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div>
      <Link href="/register" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="size-4" aria-hidden /> Register</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4"><AvatarChip name={person.name} size={56} /><div><h1 className="text-3xl font-extrabold tracking-tight">{person.name}</h1><p className="font-mono text-sm text-ink-soft">{person.phone ?? "No phone saved"}</p></div></div>
        <div className="text-right"><div className="text-xs uppercase tracking-wide text-ink-soft">Owes you</div><div className="font-mono text-3xl font-semibold">{rs(sum.owed)}</div></div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button onClick={() => setPay(true)} disabled={sum.owed === 0}>Record payment</Button>
        <Button variant="outline" onClick={() => setAdd(true)}>New udhaar</Button>
        {person.phone && sum.owed > 0 && <a href={whatsappLink(person.phone, `${person.name.split(" ")[0]} sahib, ${rs(sum.owed)} ka hisab baqi hai. Shukriya.`)} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center border border-ink px-3 text-sm font-semibold hover:bg-paper">Remind on WhatsApp</a>}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-y-[1.5px] border-ink text-sm">
          <thead><tr className="text-left text-xs uppercase tracking-wide text-ink-soft"><th className="py-2">Date</th><th>Entry</th><th className="text-right">Given</th><th className="text-right">Received</th></tr></thead>
          <tbody className="divide-y divide-rule">
            {rows.map((r) => (<tr key={r.id}><td className="py-3 font-mono">{fmtDay(r.date)}</td><td>{r.label}{r.sub && <div className="text-xs text-ink-soft">{r.sub}</div>}</td><td className="text-right font-mono">{r.debit ? rs(r.debit) : ""}</td><td className="text-right font-mono text-ok">{r.credit ? rs(r.credit) : ""}</td></tr>))}
            {rows.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-ink-soft">No entries yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <PaymentDialog open={pay} onOpenChange={setPay} personId={personId} />
      <AddEntryDialog open={add} onOpenChange={setAdd} personId={personId} />
    </div>
  );
}
