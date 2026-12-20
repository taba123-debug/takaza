"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/app/logo";
import { AppNav } from "@/components/app/app-nav";
import { QuickAddBar } from "@/components/app/quick-add-bar";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth";
import { useLedger } from "@/store/ledger";

export function AppFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const hydrated = useLedger((s) => s.hydrated);
  const user = useLedger((s) => s.user);
  const ws = useLedger((s) => s.workspace);
  const pending = useLedger((s) => s.actions.filter((a) => a.status === "pending").length);

  useEffect(() => { if (hydrated && !user) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [hydrated, user, router, path]);

  if (!hydrated || !user) return <div className="grid min-h-screen place-items-center"><Logo size={44} /></div>;

  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <header className="border-b-[1.5px] border-ink bg-cream">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="Tagaza home" className="py-3"><Logo /></Link>
          <AppNav pending={pending} variant="top" />
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs leading-tight text-ink-soft sm:block">
              <div className="font-semibold text-ink">{ws.name}</div>
              <div>{user.email}</div>
            </div>
            <Button variant="outline" size="sm" onClick={() => void logout()} className="gap-1.5 border-[1.5px] border-ink"><LogOut className="size-4" aria-hidden /><span className="hidden sm:inline">Log out</span><span className="sr-only sm:hidden">Log out</span></Button>
          </div>
        </div>
      </header>
      <QuickAddBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
      <AppNav pending={pending} variant="bottom" />
    </div>
  );
}
