export default function DashboardLoading() {
  return (
    <div className="space-y-4 p-6">
      <div className="h-6 w-56 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="h-28 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-28 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="h-28 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
      </div>
    </div>
  );
}
