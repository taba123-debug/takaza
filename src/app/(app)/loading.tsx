import { Skeleton } from "@/components/ui/skeleton";

/** Shown while an app screen loads. Mirrors the desk so nothing jumps when data arrives. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <Skeleton className="h-56 w-full rounded-none" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20 rounded-none" />)}
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Skeleton className="h-48 rounded-none" />
        <Skeleton className="h-48 rounded-none" />
      </div>
      <span className="sr-only">Loading your register</span>
    </div>
  );
}
