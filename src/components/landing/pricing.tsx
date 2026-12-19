import Link from "next/link";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    price: "Rs 0",
    note: "For a single counter or a few students",
    perks: ["Up to 10 people", "Agent drafts + WhatsApp links", "Quick-add by typing or voice", "Activity log"],
    cta: "Start free",
    href: "/signup",
    featured: false,
  },
  {
    name: "Pro",
    price: "Rs 999",
    note: "per month · for busy shops and academies",
    perks: ["Unlimited people", "Email sending", "Reply tracking + promise bookings", "Priority support"],
    cta: "Coming soon",
    href: null,
    featured: true,
  },
] as const;

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-4xl scroll-mt-16 px-4 py-16">
      <p className="font-mono text-sm text-vermilion-deep">Pricing</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Free until it earns its keep.</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <div key={p.name} className={cn("flex flex-col border-[1.5px] border-ink p-6", p.featured ? "bg-paper shadow-[6px_6px_0_0_var(--color-ink)]" : "bg-card")}>
            <h3 className="text-xl font-bold">{p.name}</h3>
            <p className="mt-1 font-mono text-3xl font-semibold">{p.price}</p>
            <p className="text-sm text-ink-soft">{p.note}</p>
            <ul className="my-5 flex-1 space-y-2 text-sm">
              {p.perks.map((x) => (
                <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />{x}</li>
              ))}
            </ul>
            {p.href ? (
              <Link href={p.href} className={buttonVariants({ size: "lg" })}>{p.cta}</Link>
            ) : (
              <span aria-disabled className={cn(buttonVariants({ size: "lg", variant: "outline" }), "pointer-events-none opacity-60")}>{p.cta}</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
