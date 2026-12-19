export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden className="flex items-center justify-center bg-vermilion text-cream font-arabic font-bold -rotate-[5deg] outline outline-2 -outline-offset-[5px] outline-cream" style={{ width: size, height: size, fontSize: size * 0.6 }}>ت</span>
      <span className="font-extrabold tracking-tight text-lg leading-none">Tagaza</span>
    </span>
  );
}
