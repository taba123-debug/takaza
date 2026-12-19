"use client";
import { useRouter } from "next/navigation";
import { useLedger } from "@/store/ledger";

export function DemoButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const signIn = useLedger((s) => s.signIn);
  return (
    <button type="button" className={className} onClick={() => { signIn("demo@tagaza.pk"); router.push("/desk"); }}>
      {children}
    </button>
  );
}
