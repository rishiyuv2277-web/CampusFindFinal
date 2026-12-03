export function ItemCardSkeleton() {
  return (
    <div className="hud-panel overflow-hidden rounded-2xl">
      <div className="h-44 w-full animate-pulse bg-slate-800/70" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div className="h-3 w-24 animate-pulse rounded bg-slate-800" />
          <div className="h-3 w-16 animate-pulse rounded bg-slate-800" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded bg-slate-700/80" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-800/80" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-slate-800/80" />
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <div className="h-3 w-28 animate-pulse rounded bg-slate-800" />
          <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div className="hud-panel rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-800" />
        <div className="h-3 w-14 animate-pulse rounded bg-slate-800" />
      </div>
      <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-700" />
      <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-800" />
    </div>
  );
}
