import { cn } from "@/lib/utils";

interface SkeletonCardProps {
  className?: string;
  lines?: number;
  showAvatar?: boolean;
  showImage?: boolean;
}

export function SkeletonCard({
  className,
  lines = 3,
  showAvatar = false,
  showImage = false,
}: SkeletonCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 overflow-hidden transition-shadow duration-300",
        className,
      )}
    >
      {showImage && (
        <div className="skeleton-shimmer rounded-xl mb-4 h-44 w-full bg-muted/60" />
      )}
      <div className="flex items-start gap-4">
        {showAvatar && (
          <div className="skeleton-shimmer flex-shrink-0 h-11 w-11 rounded-full bg-muted/60" />
        )}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="skeleton-shimmer h-4 rounded-lg w-3/4 bg-muted/60" />
          {Array.from({ length: lines }).map((_, i) => (
            <div
              key={`skeleton-row-${String(i)}`}
              className="skeleton-shimmer h-3 rounded-md bg-muted/60"
              style={{ width: i === lines - 1 ? "55%" : "100%" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      {/* Table header skeleton */}
      <div className="flex items-center gap-4 px-6 py-3.5 border-b border-border bg-muted/30">
        <div className="skeleton-shimmer h-3.5 w-24 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-3.5 w-20 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-3.5 w-28 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-3.5 w-16 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-3.5 w-20 rounded-md bg-muted/60 ml-auto" />
      </div>
      {/* Table rows */}
      <div className="divide-y divide-border/50">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={`skeleton-table-row-${String(i)}`}
            className="flex items-center gap-4 px-6 py-4 hover:bg-muted/20 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="skeleton-shimmer h-9 w-9 rounded-full bg-muted/60 flex-shrink-0" />
              <div className="skeleton-shimmer h-3.5 w-32 rounded-md bg-muted/60" />
            </div>
            <div className="skeleton-shimmer h-3.5 w-24 rounded-md bg-muted/60" />
            <div className="skeleton-shimmer h-3.5 w-28 rounded-md bg-muted/60" />
            <div className="skeleton-shimmer h-6 w-16 rounded-full bg-muted/60" />
            <div className="flex items-center gap-2 ml-auto">
              <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-muted/60" />
              <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-muted/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonKPI() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 space-y-4 relative overflow-hidden">
      {/* Label */}
      <div className="flex items-center justify-between">
        <div className="skeleton-shimmer h-3 w-28 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-6 w-6 rounded-md bg-muted/60" />
      </div>
      {/* Large number */}
      <div className="skeleton-shimmer h-12 w-36 rounded-lg bg-muted/60" />
      {/* Trend indicator */}
      <div className="flex items-center gap-2">
        <div className="skeleton-shimmer h-5 w-14 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-3 w-20 rounded-md bg-muted/60" />
      </div>
      {/* Sparkline area */}
      <div className="skeleton-shimmer h-10 w-full rounded-lg bg-muted/60 mt-2" />
    </div>
  );
}

export function SkeletonPropertyCard() {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="skeleton-shimmer h-48 w-full bg-muted/60" />
      <div className="p-5 space-y-3">
        <div className="skeleton-shimmer h-4 w-3/4 rounded-lg bg-muted/60" />
        <div className="flex items-center gap-2">
          <div className="skeleton-shimmer h-3 w-4 rounded-md bg-muted/60" />
          <div className="skeleton-shimmer h-3 w-32 rounded-md bg-muted/60" />
        </div>
        <div className="flex items-center gap-4 pt-2">
          <div className="skeleton-shimmer h-3 w-16 rounded-md bg-muted/60" />
          <div className="skeleton-shimmer h-3 w-16 rounded-md bg-muted/60" />
          <div className="skeleton-shimmer h-3 w-16 rounded-md bg-muted/60" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonLeadCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="skeleton-shimmer h-10 w-10 rounded-full bg-muted/60 flex-shrink-0" />
        <div className="flex-1 min-w-0 space-y-2">
          <div className="skeleton-shimmer h-4 w-32 rounded-lg bg-muted/60" />
          <div className="skeleton-shimmer h-3 w-24 rounded-md bg-muted/60" />
        </div>
        <div className="skeleton-shimmer h-6 w-16 rounded-full bg-muted/60" />
      </div>
      <div className="skeleton-shimmer h-3 w-full rounded-md bg-muted/60" />
      <div className="flex items-center justify-between pt-1">
        <div className="skeleton-shimmer h-3 w-20 rounded-md bg-muted/60" />
        <div className="flex items-center gap-2">
          <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-muted/60" />
          <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-muted/60" />
          <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-muted/60" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonActivityFeed({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-0">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={`activity-skeleton-${String(i)}`}
          className="flex items-start gap-4 py-4 px-2"
        >
          <div className="skeleton-shimmer h-9 w-9 rounded-full bg-muted/60 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="skeleton-shimmer h-3.5 w-full rounded-md bg-muted/60" />
            <div className="skeleton-shimmer h-3 w-20 rounded-md bg-muted/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonRequirementCard() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton-shimmer h-10 w-10 rounded-full bg-muted/60" />
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="skeleton-shimmer h-3.5 w-24 rounded-md bg-muted/60" />
          <div className="skeleton-shimmer h-3 w-16 rounded-md bg-muted/60" />
        </div>
      </div>
      <div className="skeleton-shimmer h-8 w-32 rounded-lg bg-muted/60" />
      <div className="flex items-center gap-2">
        <div className="skeleton-shimmer h-6 w-20 rounded-full bg-muted/60" />
        <div className="skeleton-shimmer h-6 w-20 rounded-full bg-muted/60" />
        <div className="skeleton-shimmer h-6 w-16 rounded-full bg-muted/60" />
      </div>
      <div className="skeleton-shimmer h-3 w-full rounded-md bg-muted/60" />
      <div className="flex items-center justify-between pt-1">
        <div className="skeleton-shimmer h-3 w-28 rounded-md bg-muted/60" />
        <div className="skeleton-shimmer h-8 w-28 rounded-xl bg-muted/60" />
      </div>
    </div>
  );
}
