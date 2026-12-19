import Link from "next/link";
import { BellRing, BookOpenCheck, Brain, Languages, Mic, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/app/logo";
import { buttonVariants } from "@/components/ui/button";
import { DemoButton } from "@/components/landing/demo-button";
import { LedgerIllustration, PhoneChatIllustration } from "@/components/illustrations/ledger";
import { HeroDemo } from "@/components/landing/hero-demo";
import { ProductVideo } from "@/components/landing/product-video";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { Faq } from "@/components/landing/faq";
import { MobileNav, navLinks } from "@/components/landing/mobile-nav";

const features = [
  [BookOpenCheck, "Type, don’t fill forms", "“Ali ko 500 udhaar, Friday tak” becomes a ledger entry. Roman Urdu or English."],
  [Brain, "An agent that explains itself", "It reads the ledger, checks history, picks a tone, and shows you why."],
  [BellRing, "You stay in control", "Every reminder waits for your OK. Nothing is sent on its own."],
  [Languages, "Writes like a real shopkeeper", "Polite, firm or final reminders in natural Roman Urdu."],
  [ShieldCheck, "Disputes handled", "If a customer says an amount is wrong, the agent only chases the undisputed part."],
  [Mic, "Speak your entries", "Say it out loud when your hands are busy at the counter."],
] as const;

const audiences = [["Shopkeepers", "Customers who take udhaar and forget."], ["Home tutors", "Monthly fees that drift into next month."], ["Academies", "Dozens of students, one register."]];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-rule bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav aria-label="Page" className="hidden gap-6 text-sm font-semibold text-ink-soft md:flex">{navLinks.map(([l, h]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}</nav>
          <div className="flex items-center gap-2"><Link href="/login" className={buttonVariants({ variant: "ghost" })}>Log in</Link><Link href="/signup" className={buttonVariants()}>Start free</Link><MobileNav /></div>
        </div>
      </header>

      <main>
        <section id="demo" className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <p className="inline-block border border-ink bg-paper px-2.5 py-1 font-mono text-xs">Banao Express · built in 72 hours</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Stop chasing udhaar.<br /><span className="text-vermilion">Let an agent do it politely.</span></h1>
            <p className="mt-5 max-w-lg text-lg text-ink-soft">Tagaza is the collections agent for Pakistani shopkeepers, tutors and academies. It keeps every pending due in one register and drafts the reminder. You tap approve.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/signup" className={buttonVariants({ size: "lg" })}>Start free</Link>
              <DemoButton>Open the demo desk</DemoButton>
              <a href="#video" className={buttonVariants({ size: "lg", variant: "ghost" })}>Watch the tour</a>
            </div>
          </div>
          <HeroDemo />
        </section>

        <HowItWorks />

        <section id="video" className="scroll-mt-16 border-y-[1.5px] border-ink bg-paper py-16">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="text-3xl font-extrabold tracking-tight">See it work in 23 seconds</h2>
            <p className="mb-6 mt-1 text-ink-soft">From a typed sentence to money collected.</p>
            <ProductVideo />
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
          <LedgerIllustration className="w-full max-w-md justify-self-center" />
          <div>
            <p className="font-mono text-sm text-vermilion-deep">The problem</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Paper khatas forget. Customers forget faster.</h2>
            <p className="mt-3 text-ink-soft">Dues live in notebooks and chat threads. Asking feels awkward, so owners wait, and the money gets harder to collect every week. Tagaza keeps one register and asks at the right time, in the right tone.</p>
          </div>
        </section>

        <section id="features" className="mx-auto scroll-mt-16 max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight">Small tool. Real agent.</h2>
          <ul className="mt-8 grid gap-px border-[1.5px] border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([Icon, t, d]) => (
              <li key={t} className="bg-card p-5"><Icon className="size-6 text-vermilion" aria-hidden /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-ink-soft">{d}</p></li>
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-mono text-sm text-vermilion-deep">The agent, in action</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">It drafts. They reply. You get paid.</h2>
            <p className="mt-3 max-w-lg text-ink-soft">When someone promises Friday, the agent books a check for Saturday. When they dispute an amount, it only chases the rest. Every step is in your activity log.</p>
          </div>
          <PhoneChatIllustration className="h-[420px] justify-self-center" />
        </section>

        <section id="impact" className="bg-ink py-16 text-cream">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Udhaar runs the neighbourhood economy.</h2>
              <p className="mt-3 text-cream/80">Small businesses carry credit on paper khatas and awkward WhatsApp chats. Cash gets stuck, relationships get strained, and owners feel they cannot ask. Tagaza makes asking easy, polite and consistent, so honest businesses get paid on time.</p>
              <p className="mt-3 text-cream/80">Judged by the question: does this do something for Pakistan? We think recovering owed money for small businesses does.</p>
            </div>
            <ul className="space-y-3">
              {audiences.map(([t, d]) => <li key={t} className="border border-cream/30 p-4"><div className="font-bold">{t}</div><div className="text-sm text-cream/70">{d}</div></li>)}
            </ul>
          </div>
        </section>

        <Pricing />
        <Faq />

        <section className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight">Open your register. Collect what you are owed.</h2>
          <div className="mt-6 flex justify-center gap-3"><Link href="/signup" className={buttonVariants({ size: "lg" })}>Start free</Link><DemoButton>Try the demo desk</DemoButton></div>
        </section>
      </main>
      <footer className="border-t-[1.5px] border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
          <Logo size={28} />
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-ink-soft">
            {navLinks.map(([l, h]) => <a key={h} href={h} className="hover:text-ink">{l}</a>)}
            <Link href="/login" className="hover:text-ink">Log in</Link>
          </nav>
          <p className="font-mono text-xs text-ink-soft">Banao Express hackathon · December 2026</p>
        </div>
      </footer>
    </div>
  );
}
