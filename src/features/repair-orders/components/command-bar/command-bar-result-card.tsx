"use client";

import type { CommandBarResult } from "../../lib/command-bar-types";

interface CommandBarResultCardProps {
  result: CommandBarResult;
  selected: boolean;
  onSelect: () => void;
  labels: {
    suggestedBadge: string;
  };
}

export const CommandBarResultCard = ({
  result,
  selected,
  onSelect,
  labels,
}: CommandBarResultCardProps) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-xl border p-4 text-left transition-colors ${
        selected
          ? "border-violet-500/60 bg-violet-50/80 dark:border-violet-500/50 dark:bg-violet-900/20"
          : "border-stone-200 bg-white hover:border-stone-300 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-600"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-stone-900 dark:text-zinc-50">{result.title}</p>
          {result.subtitle ? (
            <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">{result.subtitle}</p>
          ) : null}
        </div>
        {result.suggested ? (
          <span className="shrink-0 rounded-md bg-violet-100 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
            {labels.suggestedBadge}
          </span>
        ) : null}
      </div>
      {result.reason ? (
        <p className="mt-2.5 line-clamp-2 text-sm text-stone-600 dark:text-zinc-300">{result.reason}</p>
      ) : null}
    </button>
  );
};
