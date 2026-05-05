"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CATALOG_PAGE_SIZE } from "@/features/catalog/lib/catalog-constants";
import type { CatalogWarrantyRow } from "@/features/catalog/lib/catalog-api-types";
import type {
  WarrantiesStatusFilter,
  WarrantiesTypeFilter,
} from "@/features/catalog/components/warranties-toolbar";

const noopRefetch = async () => ({ data: undefined });

export function useCatalogWarranties(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("title");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);
  const [statusFilter, setStatusFilter] = useState<WarrantiesStatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<WarrantiesTypeFilter>("all");
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set<string>());

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, statusFilter, typeFilter]);

  const ready = !locationLoading && selectedShopId != null;

  const records: CatalogWarrantyRow[] = [];
  const allRecords: CatalogWarrantyRow[] = [];

  const statusCounts = { all: 0, active: 0, inactive: 0 };

  const hasActiveFilters =
    statusFilter !== "all" || typeFilter !== "all" || debouncedSearch.length > 0;

  const handleSort = useCallback((field: string) => {
    setSortField((current) => {
      if (current === field) {
        setSortOrder((o) => (o === 1 ? -1 : 1));
        return current;
      }
      setSortOrder(1);
      return field;
    });
    setPage(0);
  }, []);

  const toggleRow = useCallback((id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const setAllVisible = useCallback(
    (ids: ReadonlyArray<string>, nextChecked: boolean) => {
      setSelectedIds((current) => {
        const next = new Set(current);
        for (const id of ids) {
          if (nextChecked) next.add(id);
          else next.delete(id);
        }
        return next;
      });
    },
    []
  );

  const clearAllFilters = useCallback(() => {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
  }, []);

  return {
    PAGE_SIZE: CATALOG_PAGE_SIZE,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    statusCounts,
    records,
    allRecords,
    totalCount: 0,
    loading: false,
    error: null as string | null,
    refetchList: noopRefetch,
    handleSort,
    ready,
    hasActiveFilters,
    clearAllFilters,
    selectedIds,
    toggleRow,
    clearSelection,
    setAllVisible,
  };
}
