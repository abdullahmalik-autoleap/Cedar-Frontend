import type { LucideIcon } from "lucide-react";

export interface EntityStatItem {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  /** Emphasize (e.g. balance due) */
  highlight?: "teal" | "amber" | "default";
}

interface EntityStatBarProps {
  stats: EntityStatItem[];
  className?: string;
}

export function EntityStatBar({ stats, className = "" }: EntityStatBarProps) {
  if (stats.length === 0) return null;

  return (
    <div
      className={`grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 ${className}`}
    >
      {stats.map((s, i) => {
        const Icon = s.icon;
        const highlightClass =
          s.highlight === "amber"
            ? "border-amber-200 bg-amber-50/80 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
            : s.highlight === "teal"
              ? "border-teal-200 bg-teal-50/80 text-teal-900 dark:border-teal-900/50 dark:bg-teal-950/30 dark:text-teal-200"
              : "border-gray-200 bg-white text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";

        return (
          <div
            key={`${s.label}-${i}`}
            className={`flex min-w-0 items-start gap-2 rounded-lg border px-3 py-2.5 shadow-sm ${highlightClass}`}
          >
            {Icon ? (
              <Icon className="mt-0.5 h-4 w-4 shrink-0 opacity-70" strokeWidth={1.5} />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {s.label}
              </p>
              <p className="mt-0.5 truncate text-sm font-bold tabular-nums">{s.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
