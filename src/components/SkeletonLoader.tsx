"use client";

export function SkeletonLoader() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Hero card */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-48 w-full" />

      {/* KPI cards row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-xl bg-slate-200 dark:bg-slate-700 h-28" />
        ))}
      </div>

      {/* Cost by Period + Service Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-slate-200 dark:bg-slate-700 h-72" />
        <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-72" />
      </div>

      {/* Daily Trend + Region Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl bg-slate-200 dark:bg-slate-700 h-72" />
        <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-72" />
      </div>

      {/* Cost Drilldown */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-80 p-6 space-y-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-4 w-4 bg-slate-300 dark:bg-slate-600 rounded" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded flex-1" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-24" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-20" />
          </div>
        ))}
      </div>

      {/* Anomaly Alerts */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-48 p-6 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-3 w-3 bg-slate-300 dark:bg-slate-600 rounded-full" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded flex-1" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-32" />
          </div>
        ))}
      </div>

      {/* Cost Comparison */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-56 p-6 space-y-3">
        <div className="h-12 bg-slate-300 dark:bg-slate-600 rounded w-full" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded flex-1" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-20" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-20" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-20" />
          </div>
        ))}
      </div>

      {/* Coverage Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-64" />
        <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-64" />
      </div>

      {/* Rightsizing */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-48 p-6 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-5 w-16 bg-slate-300 dark:bg-slate-600 rounded" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded flex-1" />
            <div className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-24" />
          </div>
        ))}
      </div>

      {/* Dimension Explorer */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-64 p-6 space-y-3">
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-8 w-24 bg-slate-300 dark:bg-slate-600 rounded" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 flex-1">
          <div className="bg-slate-300 dark:bg-slate-600 rounded h-40" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-4 bg-slate-300 dark:bg-slate-600 rounded" />
            ))}
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="rounded-xl bg-slate-200 dark:bg-slate-700 h-48 p-6 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-4 bg-slate-300 dark:bg-slate-600 rounded w-3/4" />
        ))}
      </div>
    </div>
  );
}
