export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-ink-200/70 ${className}`} aria-hidden="true" />
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card" aria-hidden="true">
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-5 w-1/4" />
      </div>
    </div>
  )
}

export default Skeleton
