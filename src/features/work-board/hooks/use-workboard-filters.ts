"use client";

import { useState, useCallback, useMemo } from "react";

import {
  EMPTY_FILTERS,
  countActiveFilters,
} from "../types";
import type { WorkboardFilters } from "../types";

export function useWorkboardFilters() {
  const [filters, setFilters] = useState<WorkboardFilters>(EMPTY_FILTERS);

  const setFilter = useCallback(
    <K extends keyof WorkboardFilters>(key: K, value: WorkboardFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleArrayItem = useCallback(
    (key: "techs" | "priorities" | "tags" | "customerTags" | "finalizeType", id: string) => {
      setFilters((prev) => {
        const arr = prev[key];
        const next = arr.includes(id) ? arr.filter((v) => v !== id) : [...arr, id];
        return { ...prev, [key]: next };
      });
    },
    []
  );

  const clearFilter = useCallback((key: keyof WorkboardFilters) => {
    setFilters((prev) => ({ ...prev, [key]: EMPTY_FILTERS[key] }));
  }, []);

  const clearAll = useCallback(() => setFilters(EMPTY_FILTERS), []);

  const activeCount = useMemo(() => countActiveFilters(filters), [filters]);

  return { filters, setFilter, toggleArrayItem, clearFilter, clearAll, activeCount };
}
