export function PlanMeter({ used, limit }: { used: number; limit: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm"><span>People in register</span><span className="font-mono">{used} / {limit}</span></div>
      <div className="mt-1 h-3 bg-paper" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit}><div className="h-full bg-vermilion" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} /></div>
    </div>
  );
}
