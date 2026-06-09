export function SkeletonTable({
  rows = 5,
  columns = 7,
}: { rows?: number; columns?: number }) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex gap-4 pb-3 border-b border-border">
        {Array.from({ length: columns }).map((_, i) => (
          <div
            key={`header-${String(i)}`}
            className="h-4 bg-muted rounded skeleton-shimmer flex-1"
            style={{ maxWidth: i === 0 ? "200px" : "120px" }}
          />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={`row-${String(rowIndex)}`} className="flex gap-4 py-3">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div
              key={`cell-${String(rowIndex)}-${String(colIndex)}`}
              className="h-4 bg-muted/60 rounded skeleton-shimmer flex-1"
              style={{ maxWidth: colIndex === 0 ? "200px" : "120px" }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
