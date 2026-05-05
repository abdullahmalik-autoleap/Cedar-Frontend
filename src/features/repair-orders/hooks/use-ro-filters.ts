"use client";

import { useState, useCallback, useMemo } from "react";

import {
  EMPTY_RO_FILTERS,
  countActiveRoFilters,
} from "../types";
import type { RoFilters } from "../types";

export function useRoFilters() {
  const [filters, setFilters] = useState<RoFilters>(EMPTY_RO_FILTERS);

  const setFilter = useCallback(
    <K extends keyof RoFilters>(key: K, value: RoFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const toggleArrayItem = useCallback(
    (key: "techs" | "tags" | "customerTags" | "finalizeType", id: string) => {
      setFilters((prev) => {
        const arr = prev[key];
        const next = arr.includes(id) ? arr.filter((v) => v !== id) : [...arr, id];
        return { ...prev, [key]: next };
      });
    },
    []
  );

  const clearFilter = useCallback((key: keyof RoFilters) => {
    setFilters((prev) => ({ ...prev, [key]: EMPTY_RO_FILTERS[key] }));
  }, []);

  const clearAll = useCallback(() => setFilters(EMPTY_RO_FILTERS), []);

  const activeCount = useMemo(() => countActiveRoFilters(filters), [filters]);

  return { filters, setFilter, toggleArrayItem, clearFilter, clearAll, activeCount };
}
