import { initials } from "@/lib/derive";
const tints = ["bg-vermilion text-cream", "bg-ink text-cream", "bg-ok text-cream", "bg-warn text-cream", "bg-ink-soft text-cream"];
export function AvatarChip({ name, size = 40 }: { name: string; size?: number }) {
  const i = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % tints.length;
  return <span aria-hidden className={`grid shrink-0 place-items-center font-bold ${tints[i]}`} style={{ width: size, height: size, fontSize: size * 0.38 }}>{initials(name)}</span>;
}
