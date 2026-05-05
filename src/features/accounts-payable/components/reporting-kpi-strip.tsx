"use client";

export interface ReportingKpiItem {
  id: string;
  label: string;
  value: string;
  /** Muted secondary line (e.g. PO counts under an aging bucket). */
  subLabel?: string;
}

interface ReportingKpiStripProps {
  items: ReportingKpiItem[];
}

export const ReportingKpiStrip = ({ items }: ReportingKpiStripProps) => {
  if (items.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className={
            idx === 0
              ? "rounded-lg border border-teal-200 bg-teal-50/60 px-4 py-3 dark:border-teal-900/60 dark:bg-teal-950/30"
              : "rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-900"
          }
        >
          <p className="text-xs font-medium tracking-wide text-gray-500 dark:text-gray-400">
            {item.label}
          </p>
          <p
            className={
              idx === 0
                ? "mt-1 font-mono text-lg font-bold text-teal-700 dark:text-teal-400"
                : "mt-1 font-mono text-lg font-semibold text-gray-900 dark:text-gray-100"
            }
          >
            {item.value}
          </p>
          {item.subLabel != null && item.subLabel !== "" ? (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{item.subLabel}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
};
