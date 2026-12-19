import Link from "next/link";
import { Check, X } from "lucide-react";
import { Logo } from "@/components/app/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DemoButton } from "@/components/landing/demo-button";
import { KhataPad } from "@/components/landing/khata-pad";
import { ToneDemo } from "@/components/landing/tone-demo";
import { Ticker } from "@/components/landing/ticker";
import { Reveal, InViewGroup } from "@/components/landing/reveal";
import { SplitHeadline } from "@/components/landing/split-headline";
import { MobileNav, navLinks } from "@/components/landing/mobile-nav";

const btn = "h-12! rounded-none! px-6! text-[15px]! font-semibold transition-transform hover:-translate-y-0.5";
const btnPrimary = cn(buttonVariants({ size: "lg" }), btn);
const btnQuiet = cn(buttonVariants({ size: "lg", variant: "outline" }), btn, "border-[1.5px] border-ink");
const h2 = "max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl";

const steps = [
  ["Write it", "“Ali ko 500 udhaar, Friday tak.” Roman Urdu or English, typed or spoken."],
  ["Agent drafts", "When the due date passes, it checks how late it is and writes the reminder."],
  ["You approve", "Read it, change a word, tap approve. Nothing is sent before this."],
  ["WhatsApp opens", "The number and message are already filled in. You press send, then record the payment."],
];

const never = [
  "Send a message you have not approved",
  "Chase an amount your customer disputes",
  "Guess a phone number or an amount",
  "Pick a tone without telling you why",
];

const trades = [
  ["Shopkeepers", "Bilal ko 1200 ration udhaar", "Customers who take udhaar and forget."],
  ["Home tutors", "Ayesha fees 4000, 5 tareekh tak", "Monthly fees that drift into next month."],
  ["Academies", "Grade 9, 14 students baqi", "Dozens of students, one register."],
];

const faqs = [
  ["Will it message my customers without asking me?", "No. The agent only writes drafts. Nothing leaves until you read it and tap approve."],
  ["Which languages does it understand?", "Roman Urdu and English, mixed freely. “Sana ko 2 hazar udhaar kal tak” works as written."],
  ["What if a customer says the amount is wrong?", "Mark the disputed part. The agent chases only the rest and records why."],
  ["Is my register private?", "Every workspace is separate. Other businesses cannot see your people or entries."],
];

const plans = [
  { name: "Free", price: "Rs 0", note: "For one counter or a few students", perks: ["Up to 10 people", "Agent drafts and WhatsApp links", "Quick-add by typing or voice", "Activity log"], href: "/signup" },
  { name: "Pro", price: "Rs 999 a month", note: "For busy shops and academies", perks: ["Unlimited people", "Email reminders", "Reply tracking and promise bookings", "Priority support"], href: null },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <div aria-hidden className="lp-progress fixed inset-x-0 top-0 z-50 h-[3px] bg-vermilion" />
      <header className="sticky top-0 z-30 border-b border-rule bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" aria-label="Tagaza home"><Logo /></Link>
          <nav aria-label="Page" className="hidden gap-7 text-sm font-semibold text-ink-soft md:flex">
            {navLinks.map(([l, h]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>Log in</Link>
            <Link href="/signup" className={buttonVariants()}>Start free</Link>
            <MobileNav />
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:pt-20">
          <div>
            <SplitHeadline text="Write the udhaar. Tagaza asks for it back." className="text-[2.75rem] font-extrabold leading-[1] tracking-tight sm:text-6xl lg:text-[4.25rem]" />
            <p className="lp-pop mt-6 max-w-md text-lg leading-relaxed text-ink-soft [animation-delay:900ms]">
              Type a sentence into your khata. When a payment runs late, the agent drafts a polite reminder in Roman Urdu. You read it, approve it, and WhatsApp opens ready to send.
            </p>
            <div className="lp-pop mt-8 flex flex-wrap gap-3 [animation-delay:1100ms]">
              <Link href="/signup" className={btnPrimary}>Start your khata</Link>
              <DemoButton className={btnQuiet}>Open the demo desk</DemoButton>
            </div>
            <p className="lp-pop mt-4 text-sm text-ink-soft [animation-delay:1250ms]">Free for up to 10 people. Nothing is sent without your approval.</p>
          </div>
          <div className="lp-pop [animation-delay:500ms]"><KhataPad /></div>
        </section>

        <Ticker />

        <section id="voices" className="scroll-mt-16 py-20">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal><h2 className={h2}>Thirty days of udhaar, in thirty seconds.</h2>
            <p className="mt-4 max-w-md text-ink-soft">The agent notices the missed date, drafts the next message and gets firmer as the days pile up. You approve every one. Watch Bilal&rsquo;s debt play out, or drag to any day.</p></Reveal>
            <div className="mt-12"><ToneDemo /></div>
          </div>
        </section>

        <section id="how" className="scroll-mt-16 border-y-[1.5px] border-ink bg-paper py-20">
          <div className="mx-auto max-w-6xl px-5">
            <Reveal><h2 className={h2}>From a sentence to money collected.</h2></Reveal>
            <ol className="mt-12 border-t-[1.5px] border-ink">
              {steps.map(([t, d], i) => (
                <Reveal as="li" key={t} delay={i * 90} className="grid gap-2 border-b border-rule py-6 sm:grid-cols-[4rem_14rem_1fr] sm:items-baseline sm:gap-6">
                  <span className="font-mono text-3xl font-bold tabular-nums text-vermilion">{i + 1}</span>
                  <h3 className="text-2xl font-bold">{t}</h3>
                  <p className="max-w-lg text-ink-soft">{d}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-ink py-20 text-cream">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-2">
            <Reveal>
              <h2 className={h2}>The agent drafts. You decide.</h2>
              <p className="mt-4 max-w-md text-cream/70">Chasing money is personal. So the agent is built to stay inside a few clear lines.</p>
            </Reveal>
            <InViewGroup as="ul" className="divide-y divide-cream/20 border-y border-cream/20">
              {never.map((x, i) => (
                <li key={x} className="flex items-center gap-4 py-4 text-lg">
                  <X className="size-5 shrink-0 text-vermilion" aria-hidden />
                  <span className="lp-strike" style={{ "--i": i } as React.CSSProperties}><span className="sr-only">It never will: </span>{x}</span>
                </li>
              ))}
            </InViewGroup>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <Reveal><h2 className={h2}>For anyone who lends on trust.</h2></Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {trades.map(([t, line, d], i) => (
              <Reveal key={t} delay={i * 120} className="border-t-[1.5px] border-ink pt-4">
                <h3 className="text-2xl font-bold">{t}</h3>
                <p className="mt-3 border-b-2 border-vermilion pb-1 font-mono text-[15px] font-semibold text-vermilion-deep">{line}</p>
                <p className="mt-3 text-ink-soft">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="pricing" className="scroll-mt-16 border-y-[1.5px] border-ink bg-paper py-20">
          <div className="mx-auto max-w-4xl px-5">
            <Reveal><h2 className={h2}>Free until it earns its keep.</h2></Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {plans.map((p, i) => (
                <Reveal key={p.name} delay={i * 120} className={cn("flex flex-col border-[1.5px] border-ink bg-card p-6", p.href && "shadow-[6px_6px_0_0_var(--color-ink)]")}>
                  <h3 className="text-xl font-bold">{p.name}</h3>
                  <p className="mt-1 font-mono text-3xl font-semibold">{p.price}</p>
                  <p className="text-sm text-ink-soft">{p.note}</p>
                  <ul className="my-5 flex-1 space-y-2 text-[15px]">
                    {p.perks.map((x) => <li key={x} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-ok" aria-hidden />{x}</li>)}
                  </ul>
                  {p.href ? <Link href={p.href} className={cn(btnPrimary, "w-full")}>Start free</Link> : <span aria-disabled className={cn(btnQuiet, "w-full border-rule text-ink-soft")}>Coming soon</span>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-5 py-20">
          <Reveal><h2 className={h2}>Questions owners ask first.</h2></Reveal>
          <div className="mt-8 border-t-[1.5px] border-ink">
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-b border-rule">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold hover:text-vermilion-deep [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="font-mono text-2xl text-vermilion transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-xl pb-5 text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-vermilion py-20 text-cream">
          <Reveal className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Open your khata. Get paid what you are owed.</h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className={cn(btn, buttonVariants({ size: "lg", variant: "secondary" }), "text-ink")}>Start free</Link>
              <DemoButton className={cn(btn, buttonVariants({ size: "lg", variant: "outline" }), "border-[1.5px] border-cream bg-transparent! text-cream hover:bg-cream/10! hover:text-cream")}>Open the demo desk</DemoButton>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" aria-label="Tagaza home"><Logo size={28} /></Link>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            {navLinks.map(([l, h]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}
            <Link href="/login" className="hover:text-ink">Log in</Link>
          </nav>
          <span className="font-mono text-xs">Built for Banao Express, December 2026</span>
        </div>
      </footer>
    </div>
  );
}
