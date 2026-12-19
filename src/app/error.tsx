"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/app/logo";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-16">
      <Link href="/" aria-label="Tagaza home" className="mb-12 w-fit"><Logo /></Link>
      <h1 className="text-4xl font-extrabold tracking-tight">Something went wrong on our side.</h1>
      <p className="mt-3 max-w-md text-ink-soft">Your register is safe. Try again, and if it keeps happening, go back to the home page.</p>
      {error.digest && <p className="mt-3 font-mono text-xs text-ink-soft">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={reset}>Try again</Button>
        <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>Back to home</Link>
      </div>
    </main>
  );
}
