import { rs } from "@/lib/money";

export function WeeklyChart({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  return (
    <svg viewBox="0 0 220 90" role="img" aria-label={`Recovered per week: ${values.map(rs).join(", ")}`} className="w-full">
      {values.map((v, i) => {
        const h = Math.max(3, (v / max) * 62);
        return (
          <g key={i}>
            <rect x={14 + i * 54} y={70 - h} width="34" height={h} fill={i === values.length - 1 ? "#D2381F" : "#FBF6EA"} opacity={i === values.length - 1 ? 1 : 0.35} className="tz-rise" style={{ animationDelay: `${i * 0.12}s` }} />
            <text x={31 + i * 54} y="84" textAnchor="middle" fontSize="9" fill="#FBF6EA" opacity=".6" fontFamily="IBM Plex Mono, monospace">{i === values.length - 1 ? "This wk" : `Wk ${i + 1}`}</text>
          </g>
        );
      })}
    </svg>
  );
}
