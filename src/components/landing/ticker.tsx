const items = [
  "Ali ko 500 udhaar, Friday tak",
  "Bilal · 12 days late · firm reminder drafted",
  "Hamza fees 3000 mil gayi",
  "Sana promised Friday · check booked for Saturday",
  "Zainab disputes Rs 500 · chasing Rs 4,000 only",
  "Ayesha fees 4000, 5 tareekh tak",
  "Approved · WhatsApp opened for Bilal",
];

/** Slow scrolling strip of sample entries. Decorative, so hidden from assistive tech. */
export function Ticker() {
  const row = items.map((x, i) => (
    <span key={i} className="flex shrink-0 items-center gap-8 pr-8">
      <span>{x}</span><span aria-hidden className="text-vermilion">✦</span>
    </span>
  ));
  return (
    <div aria-hidden className="lp-marquee-wrap overflow-hidden border-y-[1.5px] border-ink bg-paper py-3 font-mono text-sm">
      <div className="lp-marquee flex w-max">{row}{row}</div>
    </div>
  );
}
