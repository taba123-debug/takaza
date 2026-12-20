"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { startDemo } from "@/lib/auth";

export function DemoButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const r = await startDemo();
    if (!r.ok) { setBusy(false); return void toast.error(r.error); }
    router.push("/desk"); router.refresh();
  }
  return <button type="button" className={className} onClick={go} disabled={busy}>{children}</button>;
}
