export default function SkeletonLoader({ rows = 3, variant = 'cards' }) {
  if (variant === 'table') {
    return (
      <div className="card space-y-3 animate-pulse">
        <div className="h-5 w-48 rounded bg-gray-200" />
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-4 border-t border-gray-100 pt-3">
            <div className="h-4 rounded bg-gray-200" />
            <div className="h-4 rounded bg-gray-100" />
            <div className="h-4 rounded bg-gray-200" />
            <div className="h-4 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="card animate-pulse space-y-3">
          <div className="h-4 w-24 rounded bg-primary-light" />
          <div className="h-6 w-3/4 rounded bg-gray-200" />
          <div className="h-4 w-full rounded bg-gray-100" />
          <div className="h-4 w-2/3 rounded bg-gray-100" />
        </div>
      ))}
    </div>
  );
}
