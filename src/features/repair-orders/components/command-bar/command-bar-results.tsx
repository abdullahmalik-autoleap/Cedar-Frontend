"use client";

import type { CommandBarResult } from "../../lib/command-bar-types";

import { CommandBarResultCard } from "./command-bar-result-card";

interface CommandBarResultsProps {
  open: boolean;
  results: CommandBarResult[];
  loading: boolean;
  errorMessage: string | null;
  highlightedIndex: number;
  onHighlightIndex: (index: number) => void;
  onPickResult: (result: CommandBarResult) => void;
  labels: {
    loading: string;
    empty: string;
    suggestedBadge: string;
  };
}

export const CommandBarResults = ({
  open,
  results,
  loading,
  errorMessage,
  highlightedIndex,
  onHighlightIndex,
  onPickResult,
  labels,
}: CommandBarResultsProps) => {
  if (!open) return null;

  return (
    <div className="mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="max-h-[52vh] overflow-y-auto p-3">
        {loading ? (
          <p className="px-2 py-4 text-sm text-stone-500 dark:text-zinc-400">{labels.loading}</p>
        ) : errorMessage ? (
          <p className="px-2 py-4 text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
        ) : results.length === 0 ? (
          <p className="px-2 py-4 text-sm text-stone-500 dark:text-zinc-400">{labels.empty}</p>
        ) : (
          <div className="space-y-2.5">
            {results.map((result, index) => (
              <div key={result.id} onMouseEnter={() => onHighlightIndex(index)}>
                <CommandBarResultCard
                  result={result}
                  selected={index === highlightedIndex}
                  onSelect={() => onPickResult(result)}
                  labels={{ suggestedBadge: labels.suggestedBadge }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
