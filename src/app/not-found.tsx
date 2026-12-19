import Link from "next/link";
import { Logo } from "@/components/app/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-16">
      <Link href="/" aria-label="Tagaza home" className="mb-12 w-fit"><Logo /></Link>
      <p className="font-mono text-7xl font-bold text-vermilion">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight">This page is not in the register.</h1>
      <p className="mt-3 max-w-md text-ink-soft">The link may be old, or the person or entry was removed. Go back to the home page, or open your desk.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>Back to home</Link>
        <Link href="/desk" className={buttonVariants({ size: "lg", variant: "outline" })}>Open my desk</Link>
      </div>
    </main>
  );
}
