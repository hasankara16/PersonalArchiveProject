export default function DashboardLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-8">
        <div className="h-8 bg-bg-surface rounded w-48 mb-3" />
        <div className="h-4 bg-bg-surface rounded w-64" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="bg-bg-surface border border-border rounded-card p-4 h-24"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-bg-surface border border-border rounded-card h-64" />
        <div className="bg-bg-surface border border-border rounded-card h-64" />
      </div>
    </div>
  );
}
