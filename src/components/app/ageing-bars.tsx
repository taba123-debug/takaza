import { rs } from "@/lib/money";

export function AgeingBars({ buckets }: { buckets: { notDue: number; d1_7: number; d8_14: number; d15_30: number; d30: number } }) {
  const rows = [
    ["Not due yet", buckets.notDue], ["1 to 7 days", buckets.d1_7], ["8 to 14 days", buckets.d8_14], ["15 to 30 days", buckets.d15_30], ["30+ days", buckets.d30],
  ] as const;
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <ul className="space-y-2">
      {rows.map(([label, v]) => (
        <li key={label} className="grid grid-cols-[6.5rem_1fr_5rem] items-center gap-3 text-sm">
          <span className="text-ink-soft">{label}</span>
          <span className="h-3 bg-paper"><span className="block h-full bg-vermilion" style={{ width: `${(v / max) * 100}%` }} /></span>
          <span className="text-right font-mono">{rs(v)}</span>
        </li>
      ))}
    </ul>
  );
}
