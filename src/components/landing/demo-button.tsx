"use client";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { useLedger } from "@/store/ledger";
import { cn } from "@/lib/utils";

export function DemoButton({ size = "lg", variant = "outline", children }: { size?: "lg" | "default"; variant?: "outline" | "default" | "ghost"; children: React.ReactNode }) {
  const router = useRouter();
  const signIn = useLedger((s) => s.signIn);
  return <button type="button" className={cn(buttonVariants({ size, variant }))} onClick={() => { signIn("demo@tagaza.pk"); router.push("/desk"); }}>{children}</button>;
}
