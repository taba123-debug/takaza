"use client";
import { useState } from "react";
import { toast } from "sonner";
import { addDays, format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLedger } from "@/store/ledger";
import { outstanding } from "@/lib/derive";
import { rs } from "@/lib/money";
import type { Payment } from "@/types";

const sel = "h-11 w-full border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring";
type Props = { open: boolean; onOpenChange: (o: boolean) => void };

export function AddPersonDialog({ open, onOpenChange }: Props) {
  const addPerson = useLedger((s) => s.addPerson);
  const [f, setF] = useState({ name: "", phone: "", email: "" });
  const [err, setErr] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = addPerson({ name: f.name, phone: f.phone.replace(/\D/g, "") || undefined, email: f.email || undefined });
    if (!r.ok) return setErr(r.error);
    toast.success(r.message); setF({ name: "", phone: "", email: "" }); setErr(""); onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader><DialogTitle>Add person</DialogTitle><DialogDescription>Phone is used to open WhatsApp. Use the country code, like 923001234567.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="pn">Name</Label><Input id="pn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="h-11" autoFocus /></div>
          <div className="space-y-1.5"><Label htmlFor="pp">WhatsApp number</Label><Input id="pp" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className="h-11" /></div>
          <div className="space-y-1.5"><Label htmlFor="pe">Email (optional)</Label><Input id="pe" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="h-11" /></div>
          {err && <p role="alert" className="text-sm text-vermilion-deep">{err}</p>}
          <DialogFooter><Button type="submit">Add person</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AddEntryDialog({ open, onOpenChange, personId }: Props & { personId?: string }) {
  const people = useLedger((s) => s.people);
  const addEntry = useLedger((s) => s.addEntry);
  const [f, setF] = useState({ personId: personId ?? "", amount: "", dueDate: format(addDays(new Date(), 7), "yyyy-MM-dd"), note: "" });
  const [err, setErr] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = addEntry({ personId: personId ?? f.personId, amount: Number(f.amount), dueDate: f.dueDate, note: f.note || undefined });
    if (!r.ok) return setErr(r.error);
    toast.success(r.message); setErr(""); setF({ ...f, amount: "", note: "" }); onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader><DialogTitle>New udhaar</DialogTitle><DialogDescription>Money a customer owes you.</DialogDescription></DialogHeader>
          {!personId && <div className="space-y-1.5"><Label htmlFor="ep">Person</Label><select id="ep" className={sel} value={f.personId} onChange={(e) => setF({ ...f, personId: e.target.value })}><option value="">Choose…</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="ea">Amount (Rs)</Label><Input id="ea" inputMode="numeric" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/[^\d]/g, "") })} className="h-11 font-mono" /></div>
            <div className="space-y-1.5"><Label htmlFor="ed">Due date</Label><Input id="ed" type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} className="h-11" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="en">Note (optional)</Label><Input id="en" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className="h-11" /></div>
          {err && <p role="alert" className="text-sm text-vermilion-deep">{err}</p>}
          <DialogFooter><Button type="submit">Add udhaar</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PaymentDialog({ open, onOpenChange, personId }: Props & { personId: string }) {
  const { recordPayment, entries, payments, people } = useLedger();
  const owed = entries.filter((e) => e.personId === personId).reduce((s, e) => s + outstanding(e, payments), 0);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Payment["method"]>("cash");
  const [err, setErr] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = recordPayment(personId, Number(amount), method);
    if (!r.ok) return setErr(r.error);
    toast.success(r.message); setAmount(""); setErr(""); onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader><DialogTitle>Record payment</DialogTitle><DialogDescription>{people.find((p) => p.id === personId)?.name} owes {rs(owed)}.</DialogDescription></DialogHeader>
          <div className="space-y-1.5"><Label htmlFor="pa">Amount received (Rs)</Label><Input id="pa" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} className="h-11 font-mono" autoFocus />
            <button type="button" className="text-xs font-semibold text-vermilion-deep underline" onClick={() => setAmount(String(owed))}>Full amount, {rs(owed)}</button></div>
          <div className="space-y-1.5"><Label htmlFor="pm">Method</Label><select id="pm" className={sel} value={method} onChange={(e) => setMethod(e.target.value as Payment["method"])}><option value="cash">Cash</option><option value="jazzcash">JazzCash</option><option value="easypaisa">Easypaisa</option><option value="bank">Bank</option></select></div>
          {err && <p role="alert" className="text-sm text-vermilion-deep">{err}</p>}
          <DialogFooter><Button type="submit">Record payment</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
