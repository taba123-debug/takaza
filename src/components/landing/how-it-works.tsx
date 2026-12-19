import { CheckCheck, MessageSquareText, PenLine, Wallet } from "lucide-react";

const steps = [
  { icon: PenLine, title: "Type it", body: "“Ali ko 500 udhaar, Friday tak.” One sentence, Roman Urdu or English." },
  { icon: MessageSquareText, title: "Agent drafts", body: "It checks how late the due is, picks a tone and writes the reminder." },
  { icon: CheckCheck, title: "You approve", body: "Read it, edit it, tap approve. WhatsApp opens with the message ready." },
  { icon: Wallet, title: "Get paid", body: "Record the payment. The register and your totals update at once." },
] as const;

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16">
      <p className="font-mono text-sm text-vermilion-deep">How it works</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Four steps from udhaar to paid.</h2>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="relative border-[1.5px] border-ink bg-card p-5">
            <span className="absolute -top-3 left-4 bg-ink px-2 py-0.5 font-mono text-xs text-cream">0{i + 1}</span>
            <Icon className="size-6 text-vermilion" aria-hidden />
            <h3 className="mt-3 font-bold">{title}</h3>
            <p className="mt-1 text-sm text-ink-soft">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
