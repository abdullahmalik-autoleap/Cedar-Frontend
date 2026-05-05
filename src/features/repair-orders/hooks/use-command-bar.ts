"use client";

import { useCallback, useMemo, useState } from "react";

import type { RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";
import type { CommandBarResult } from "../lib/command-bar-types";
import type {
  ConcernCatalogSuggestion,
  ConcernSuggestionGroups,
} from "../lib/concern-catalog-suggestion-types";
import { useCatalogSearch } from "./use-catalog-search";
import { useConcernLinkedItems } from "./use-concern-linked-items";

interface UseCommandBarArgs {
  enabled: boolean;
  selectedConcern: RepairOrderConcernDraft | null;
  selectedConcernId: string | null;
  focusedServiceId: string | null;
  companyId: string | null;
  shopId: string | null;
  onSubmitConcernsInput: (value: string) => void;
}

interface UseCommandBarResult {
  mode: "concerns" | "services" | "parts";
  query: string;
  setQuery: (value: string) => void;
  onSubmit: () => void;
  onPickResult: (result: CommandBarResult) => ConcernCatalogSuggestion | null;
  results: CommandBarResult[];
  loading: boolean;
  errorMessage: string | null;
  highlightedIndex: number;
  setHighlightedIndex: (index: number) => void;
  selectNextResult: () => void;
  selectPrevResult: () => void;
  highlightedResult: CommandBarResult | null;
  clearResultsState: () => void;
  /** Catalog-linked template groups for the suggestion rail (no AI). */
  aiSuggestionGroups: ConcernSuggestionGroups | undefined;
  aiSuggestionsLoading: boolean;
}

function matchesSearch(suggestion: ConcernCatalogSuggestion, search: string): boolean {
  const normalized = search.trim().toLowerCase();
  if (!normalized) return true;
  return (
    suggestion.title.toLowerCase().includes(normalized) ||
    (suggestion.subtitle?.toLowerCase().includes(normalized) ?? false) ||
    suggestion.catalogId.toLowerCase().includes(normalized)
  );
}

function asResult(suggestion: ConcernCatalogSuggestion, suggested: boolean): CommandBarResult {
  return {
    id: suggestion.ref,
    kind: suggestion.kind,
    title: suggestion.title,
    subtitle: suggestion.subtitle,
    reason: suggestion.reason,
    suggested,
    suggestion,
  };
}

function mergeLinkedAndCatalogServiceResults(
  linkedServices: ConcernCatalogSuggestion[],
  catalogSuggestions: ConcernCatalogSuggestion[],
  search: string,
): CommandBarResult[] {
  const byRef = new Map<string, CommandBarResult>();

  for (const row of linkedServices.filter((r) => matchesSearch(r, search))) {
    byRef.set(row.ref, asResult(row, true));
  }

  for (const row of catalogSuggestions) {
    if (byRef.has(row.ref)) continue;
    byRef.set(row.ref, asResult(row, false));
  }

  return [...byRef.values()];
}

export function useCommandBar({
  enabled,
  selectedConcern,
  selectedConcernId,
  focusedServiceId,
  companyId,
  shopId,
  onSubmitConcernsInput,
}: UseCommandBarArgs): UseCommandBarResult {
  const [query, setQuery] = useState("");
  const [highlightedCursor, setHighlightedCursor] = useState(0);
  const mode = useMemo<"concerns" | "services" | "parts">(() => {
    if (focusedServiceId) return "parts";
    if (selectedConcernId) return "services";
    return "concerns";
  }, [focusedServiceId, selectedConcernId]);

  const linkedCatalogItems = useConcernLinkedItems({
    concernId: selectedConcern?.catalogConcernId ?? null,
    enabled: enabled && mode === "services" && selectedConcern != null && selectedConcernId != null,
    companyId,
    shopId,
  });

  const catalogSearch = useCatalogSearch({
    mode,
    query,
    companyId,
    shopId,
    enabled,
  });

  const linkedServiceSuggestions = useMemo<ConcernCatalogSuggestion[]>(
    () => linkedCatalogItems.data?.services ?? [],
    [linkedCatalogItems.data?.services],
  );

  const mergedSuggestionGroups = useMemo<ConcernSuggestionGroups | undefined>(() => {
    if (!selectedConcern?.catalogConcernId) {
      return undefined;
    }
    return linkedCatalogItems.data ?? undefined;
  }, [linkedCatalogItems.data, selectedConcern?.catalogConcernId]);

  const results = useMemo<CommandBarResult[]>(() => {
    if (mode === "concerns") return [];

    if (mode === "services") {
      return mergeLinkedAndCatalogServiceResults(
        linkedServiceSuggestions,
        catalogSearch.results,
        query,
      );
    }

    return catalogSearch.results.map((row) => asResult(row, false));
  }, [catalogSearch.results, linkedServiceSuggestions, mode, query]);

  const highlightedIndex =
    results.length === 0 ? 0 : Math.min(highlightedCursor, Math.max(results.length - 1, 0));

  const loading =
    mode === "services"
      ? selectedConcern?.catalogConcernId != null
        ? catalogSearch.isLoading || linkedCatalogItems.isLoading
        : catalogSearch.isLoading
      : mode === "concerns"
        ? false
        : catalogSearch.isLoading;

  const errorMessage =
    mode === "services"
      ? catalogSearch.errorMessage ??
        (selectedConcern?.catalogConcernId != null && linkedCatalogItems.error instanceof Error
          ? linkedCatalogItems.error.message
          : null)
      : catalogSearch.errorMessage;

  const onSubmit = useCallback(() => {
    if (mode !== "concerns") return;
    const trimmed = query.trim();
    if (!trimmed) return;
    onSubmitConcernsInput(trimmed);
    setQuery("");
  }, [mode, onSubmitConcernsInput, query]);

  const onPickResult = useCallback((result: CommandBarResult): ConcernCatalogSuggestion | null => {
    return result.suggestion ?? null;
  }, []);

  const selectNextResult = useCallback(() => {
    setHighlightedCursor((prev) => {
      if (results.length === 0) return 0;
      return (prev + 1) % results.length;
    });
  }, [results.length]);

  const selectPrevResult = useCallback(() => {
    setHighlightedCursor((prev) => {
      if (results.length === 0) return 0;
      return prev <= 0 ? results.length - 1 : prev - 1;
    });
  }, [results.length]);

  const highlightedResult = results[highlightedIndex] ?? null;

  const clearResultsState = useCallback(() => {
    setQuery("");
    setHighlightedCursor(0);
  }, []);

  return {
    mode,
    query,
    setQuery,
    onSubmit,
    onPickResult,
    results,
    loading,
    errorMessage,
    highlightedIndex,
    setHighlightedIndex: setHighlightedCursor,
    selectNextResult,
    selectPrevResult,
    highlightedResult,
    clearResultsState,
    aiSuggestionGroups: mergedSuggestionGroups,
    aiSuggestionsLoading:
      selectedConcern?.catalogConcernId != null ? linkedCatalogItems.isLoading : false,
  };
}
