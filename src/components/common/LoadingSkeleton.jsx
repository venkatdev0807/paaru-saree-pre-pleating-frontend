export function CardSkeleton({ count = 3, className = 'grid-cols-1 md:grid-cols-3' }) {
  return (
    <div className={`grid gap-6 ${className}`} aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="border border-[#E4D8CA] bg-white rounded-sm overflow-hidden animate-pulse">
          <div className="aspect-[4/3] bg-[#EDE3D7]" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-24 bg-[#EDE3D7] rounded-sm" />
            <div className="h-5 w-3/4 bg-[#EDE3D7] rounded-sm" />
            <div className="h-3 w-full bg-[#F6F0E8] rounded-sm" />
            <div className="h-4 w-20 bg-[#EDE3D7] rounded-sm pt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="border border-[#E4D8CA] bg-white rounded-sm overflow-hidden animate-pulse" aria-busy="true">
      <div className="divide-y divide-[#E4D8CA]">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid gap-4 px-5 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((__, cIdx) => (
              <div key={cIdx} className="h-4 bg-[#EDE3D7] rounded-sm" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
