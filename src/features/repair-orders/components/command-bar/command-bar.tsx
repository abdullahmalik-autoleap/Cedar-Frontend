"use client";

import type { CommandBarMode, CommandBarResult } from "../../lib/command-bar-types";

import { CommandBarInput } from "./command-bar-input";
import { CommandBarResults } from "./command-bar-results";

type InlineCommandContext = "concerns" | "services" | "lineItems";

interface InlineCommandInputLabels {
  placeholderConcerns: string;
  placeholderServices: string;
  placeholderLineItems: string;
  historyAria: string;
  sendAria: string;
  loading: string;
  empty: string;
  suggestedBadge: string;
}

interface InlineCommandInputProps {
  context: InlineCommandContext;
  mode: CommandBarMode;
  inputId?: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  results: CommandBarResult[];
  loading: boolean;
  errorMessage: string | null;
  highlightedIndex: number;
  onHighlightIndex: (index: number) => void;
  onSelectNext: () => void;
  onSelectPrev: () => void;
  highlightedResult: CommandBarResult | null;
  onPickResult: (result: CommandBarResult) => void;
  onClearResultsState: () => void;
  labels: InlineCommandInputLabels;
}

function placeholderForContext(context: InlineCommandContext, labels: InlineCommandInputLabels): string {
  if (context === "concerns") return labels.placeholderConcerns;
  if (context === "services") return labels.placeholderServices;
  return labels.placeholderLineItems;
}

export const InlineCommandInput = ({
  context,
  mode,
  inputId,
  query,
  onQueryChange,
  onSubmit,
  results,
  loading,
  errorMessage,
  highlightedIndex,
  onHighlightIndex,
  onSelectNext,
  onSelectPrev,
  highlightedResult,
  onPickResult,
  onClearResultsState,
  labels,
}: InlineCommandInputProps) => {
  const open = mode !== "concerns" && query.trim().length > 0;

  const handlePickAndClose = (result: CommandBarResult) => {
    onPickResult(result);
    onClearResultsState();
  };

  return (
    <div>
      <CommandBarInput
        inputId={inputId}
        value={query}
        onChange={onQueryChange}
        placeholder={placeholderForContext(context, labels)}
        busy={loading}
        onSubmit={() => {
          if (mode === "concerns") {
            onSubmit();
            return;
          }
          if (highlightedResult) {
            handlePickAndClose(highlightedResult);
          }
        }}
        onArrowDown={onSelectNext}
        onArrowUp={onSelectPrev}
        onEscape={onClearResultsState}
        labels={{ historyAria: labels.historyAria, sendAria: labels.sendAria }}
      />
      <CommandBarResults
        open={open}
        results={results}
        loading={loading}
        errorMessage={errorMessage}
        highlightedIndex={highlightedIndex}
        onHighlightIndex={onHighlightIndex}
        onPickResult={handlePickAndClose}
        labels={{
          loading: labels.loading,
          empty: labels.empty,
          suggestedBadge: labels.suggestedBadge,
        }}
      />
    </div>
  );
};

export type { InlineCommandInputLabels, InlineCommandContext };
