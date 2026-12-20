"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLedger } from "@/store/ledger";
import type { BusinessType } from "@/types";

const hints: Record<BusinessType, { label: string; example: string }> = {
  shop: { label: "Shop name", example: "Khan General Store" },
  tutor: { label: "Your tuition name", example: "Ayesha's Home Tuition" },
  academy: { label: "Academy or tuition centre name", example: "Bright Future Tuition Centre" },
  other: { label: "Business name", example: "Raza Traders" },
};

export default function Page() {
  const router = useRouter();
  const ready = useLedger((s) => !!s.workspaceId);
  const type = useLedger((s) => s.workspace.businessType);
  const setBusinessName = useLedger((s) => s.setBusinessName);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const hint = hints[type];

  function next(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Enter at least 2 characters.");
    setBusinessName(name.trim());
    router.push("/onboarding/agent");
  }
  return (
    <form onSubmit={next}>
      <p className="font-mono text-sm text-vermilion-deep">Step 2 of 3</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">What is it called?</h1>
      <p className="mt-2 text-ink-soft">This name appears on your desk and on your reminders.</p>
      <div className="mt-6 space-y-1.5">
        <Label htmlFor="biz">{hint.label}</Label>
        <Input id="biz" autoFocus value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder={hint.example} maxLength={60} className="h-12 bg-card" aria-invalid={!!err} />
        {err && <p role="alert" className="text-sm text-vermilion-deep">{err}</p>}
      </div>
      <Button type="submit" size="lg" className="mt-6" disabled={!ready}>{ready ? "Continue" : "Setting up your account..."}</Button>
    </form>
  );
}
