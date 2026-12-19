import Link from "next/link";
import { AuthShowcase } from "@/components/app/auth-showcase";
import { Logo } from "@/components/app/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthShowcase />
      <main className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-10 block lg:hidden"><Logo /></Link>
          {children}
        </div>
      </main>
    </div>
  );
}
