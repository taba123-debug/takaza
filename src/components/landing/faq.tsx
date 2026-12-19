import { Plus } from "lucide-react";

const faqs = [
  ["Will it message my customers without asking me?", "Never. The agent only writes drafts. Nothing leaves until you read it and tap approve."],
  ["Which languages does it understand?", "Roman Urdu and English, mixed freely. “Sana ko 2 hazar udhaar kal tak” works as is."],
  ["How does the reminder get sent?", "Approving opens WhatsApp with the number and message already filled in. You press send."],
  ["What if a customer disputes the amount?", "Mark the disputed part. The agent only chases the undisputed balance and notes why."],
  ["Is my data private?", "Each workspace is isolated. Other businesses cannot see your register."],
  ["Does it cost anything?", "The Free plan covers up to 10 people. Pro is for unlimited people and email."],
] as const;

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-16">
      <p className="font-mono text-sm text-vermilion-deep">FAQ</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Questions owners ask first.</h2>
      <div className="mt-6 border-[1.5px] border-ink bg-card">
        {faqs.map(([q, a]) => (
          <details key={q} className="group border-b border-rule last:border-b-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold hover:bg-paper [&::-webkit-details-marker]:hidden">
              {q}
              <Plus className="size-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden />
            </summary>
            <p className="px-4 pb-4 text-sm text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
