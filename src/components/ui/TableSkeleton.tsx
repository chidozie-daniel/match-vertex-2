export function TableSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="surface-card divide-y divide-rule" aria-busy="true" aria-label="Loading predictions">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4 px-6 py-4">
          <div className="h-4 w-1/3 rounded bg-elevated" />
          <div className="h-4 w-1/4 rounded bg-elevated" />
          <div className="h-4 w-12 rounded bg-elevated" />
        </div>
      ))}
    </div>
  );
}
