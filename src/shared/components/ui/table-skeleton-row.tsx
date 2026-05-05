import { cn } from "@/shared/lib/cn";

export interface TableSkeletonRowProps {
  /** Per-cell width templates expressed as Tailwind width classes (e.g. ["w-6", "w-40", "w-24"]). */
  widths: ReadonlyArray<string>;
  /** Optional per-cell row count (defaults to 1 line per cell). Use 2 for two-line cells. */
  lines?: ReadonlyArray<1 | 2>;
  className?: string;
}

/**
 * A single shimmering table row used while a table's data is loading.
 * Pair with multiple instances (8 is a sensible default) inside a `<tbody>`.
 */
export function TableSkeletonRow({ widths, lines, className }: TableSkeletonRowProps) {
  return (
    <tr className={cn("animate-pulse border-t border-slate-100 dark:border-navy-700", className)}>
      {widths.map((widthClass, i) => {
        const lineCount = lines?.[i] ?? 1;
        return (
          <td key={i} className="px-3 py-3">
            <div className="space-y-1.5">
              <div className={cn("h-3 rounded bg-slate-200/80 dark:bg-navy-700", widthClass)} />
              {lineCount === 2 ? (
                <div className="h-2.5 w-2/3 rounded bg-slate-200/60 dark:bg-navy-700/70" />
              ) : null}
            </div>
          </td>
        );
      })}
    </tr>
  );
}
