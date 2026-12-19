"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { useLedger } from "@/store/ledger";
import type { BusinessType } from "@/types";

const types: [BusinessType, string, string][] = [["shop", "Shopkeeper", "Customers take udhaar."], ["tutor", "Home tutor", "Parents owe fees."], ["academy", "Academy", "Students' monthly fees."], ["other", "Something else", "Any dues you track."]];

export default function Page() {
  const router = useRouter();
  return (
    <>
      <p className="font-mono text-sm text-vermilion-deep">Step 1 of 2</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">What do you run?</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {types.map(([k, t, d]) => (
          <li key={k}><button type="button" onClick={() => { const w = useLedger.getState().workspace; useLedger.setState({ workspace: { ...w, businessType: k } }); router.push("/onboarding/agent"); }} className="block w-full border-[1.5px] border-ink bg-card p-4 text-left hover:bg-paper"><span className="block font-bold">{t}</span><span className="text-sm text-ink-soft">{d}</span></button></li>
        ))}
      </ul>
      <Link href="/onboarding/agent" className={buttonVariants({ variant: "ghost", className: "mt-4" })}>Skip</Link>
    </>
  );
}
