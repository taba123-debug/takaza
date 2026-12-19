/** Headline whose words slide up out of a mask, one after another. */
export function SplitHeadline({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <h1 className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="lp-word mr-[0.25em]"><span style={{ "--i": i } as React.CSSProperties}>{w}</span></span>
      ))}
    </h1>
  );
}
