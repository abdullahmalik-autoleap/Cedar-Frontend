"use client";

import type { ReactNode } from "react";

interface FilterSectionProps {
  title: string;
  count: number;
  children: ReactNode;
}

export const FilterSection = ({ title, count, children }: FilterSectionProps) => {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {title}
        </span>
        {count > 0 ? (
          <span className="rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {count}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
};
