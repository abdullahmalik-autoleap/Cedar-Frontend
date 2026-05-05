"use client";

import { Lightbulb } from "lucide-react";

interface ReportHeadlineProps {
  primary: string;
  secondary?: string;
}

/**
 * Plain-English summary — the "single most important UX element" per the
 * reporting excellence rule (Section 8a). Shop owners read this even if
 * they look at nothing else.
 */
export const ReportHeadline = ({ primary, secondary }: ReportHeadlineProps) => {
  return (
    <section className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/30">
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">{primary}</p>
        {secondary ? <p className="mt-1 text-xs text-amber-900/80 dark:text-amber-200/80">{secondary}</p> : null}
      </div>
    </section>
  );
};
