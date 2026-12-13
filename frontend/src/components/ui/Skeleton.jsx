export function SkeletonBlock({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[2px] bg-skeleton ${className}`}
    />
  );
}

export function HomeTrendingSkeleton() {
  return (
    <div
      aria-label="Loading trending events"
      className="divide-y divide-rule border border-rule bg-surface"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
        >
          <div className="flex items-center gap-4">
            <SkeletonBlock className="h-4 w-6" />
            <SkeletonBlock className="h-5 w-48 sm:w-64" />
            <SkeletonBlock className="hidden h-4 w-32 sm:block" />
          </div>
          <SkeletonBlock className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

export function HomeDirectorySkeleton({ count = 6 }) {
  return (
    <div
      aria-label="Loading events"
      className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between bg-surface p-5 sm:p-6"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-3.5 w-16" />
            </div>
            <SkeletonBlock className="mt-4 h-7 w-4/5" />
            <SkeletonBlock className="mt-2.5 h-4 w-3/5" />
            <div className="mt-5 flex gap-2">
              <SkeletonBlock className="h-5 w-16" />
              <SkeletonBlock className="h-5 w-20" />
              <SkeletonBlock className="h-5 w-14" />
            </div>
          </div>
          <div className="mt-6 border-t border-rule pt-4">
            <SkeletonBlock className="h-4 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EventDetailsSkeleton() {
  return (
    <div
      aria-label="Loading event details"
      className="border border-rule bg-surface p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center gap-3">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-4 w-36" />
      </div>
      <SkeletonBlock className="mt-4 h-10 w-3/4 sm:w-1/2" />
      <SkeletonBlock className="mt-3 h-5 w-2/5" />
      <div className="mt-6 border-t border-rule pt-5">
        <SkeletonBlock className="h-3.5 w-32" />
        <div className="mt-3 flex flex-wrap gap-2">
          <SkeletonBlock className="h-6 w-24" />
          <SkeletonBlock className="h-6 w-28" />
          <SkeletonBlock className="h-6 w-20" />
        </div>
      </div>
    </div>
  );
}

export function OffersLedgerSkeleton() {
  return (
    <div
      aria-label="Loading offers"
      className="divide-y divide-rule border border-rule bg-surface"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <SkeletonBlock className="h-6 w-44" />
            <SkeletonBlock className="h-4 w-16" />
          </div>
          <SkeletonBlock className="mt-3 h-4 w-full" />
          <SkeletonBlock className="mt-2 h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div aria-label="Loading leaderboard" className="space-y-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="border border-rule bg-surface">
          <div className="flex items-center justify-between border-b border-rule bg-surface-muted px-5 py-4">
            <div className="space-y-2">
              <SkeletonBlock className="h-6 w-52" />
              <SkeletonBlock className="h-3.5 w-36" />
            </div>
            <SkeletonBlock className="h-5 w-20" />
          </div>
          <div className="divide-y divide-rule">
            {Array.from({ length: 3 }).map((__, rowIdx) => (
              <div
                key={rowIdx}
                className="flex items-center justify-between px-5 py-3.5"
              >
                <div className="flex items-center gap-4">
                  <SkeletonBlock className="h-4 w-6" />
                  <SkeletonBlock className="h-4 w-24" />
                  <SkeletonBlock className="h-4 w-16" />
                </div>
                <SkeletonBlock className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div aria-label="Loading profile" className="space-y-8">
      <div className="border border-rule bg-surface">
        <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-3">
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="h-8 w-64" />
            <SkeletonBlock className="h-5 w-24" />
          </div>
          <div className="flex flex-col gap-2.5 sm:items-end">
            <SkeletonBlock className="h-10 w-36" />
            <SkeletonBlock className="h-9 w-44" />
          </div>
        </div>
        <div className="grid border-t border-rule sm:grid-cols-2">
          <div className="p-6">
            <SkeletonBlock className="h-3.5 w-24" />
            <SkeletonBlock className="mt-3 h-8 w-16" />
          </div>
          <div className="border-t border-rule p-6 sm:border-l sm:border-t-0">
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="mt-3 h-8 w-16" />
          </div>
        </div>
      </div>

      <div className="divide-y divide-rule border border-rule bg-surface">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="p-5 sm:p-6">
            <SkeletonBlock className="h-6 w-56" />
            <SkeletonBlock className="mt-2 h-4 w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}
