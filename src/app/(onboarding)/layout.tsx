import { Logo } from "@/components/app/logo";
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <Logo />
      <div className="mt-10">{children}</div>
    </main>
  );
}
