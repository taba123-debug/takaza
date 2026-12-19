import Link from "next/link";
import { Logo } from "@/components/app/logo";
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <Link href="/" aria-label="Tagaza home" className="inline-block"><Logo /></Link>
      <div className="mt-10">{children}</div>
    </main>
  );
}
