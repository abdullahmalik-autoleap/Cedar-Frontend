"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CATALOG_PAGE_SIZE } from "@/features/catalog/lib/catalog-constants";

export type SupplierTypeFilter = "all" | "internal" | "online" | "sublet";
export type SupplierStatusFilter = "all" | "active" | "archive";

const noopRefetch = async () => ({ data: undefined });

export function useCatalogSuppliers(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);
  const [typeFilter, setTypeFilter] = useState<SupplierTypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<SupplierStatusFilter>("active");

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, typeFilter, statusFilter]);

  const ready = !locationLoading && selectedShopId != null;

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

  const hasActiveFilters =
    typeFilter !== "all" || statusFilter !== "all" || debouncedSearch.length > 0;

  const clearAllFilters = useCallback(() => {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("active");
  }, []);

  return {
    PAGE_SIZE: CATALOG_PAGE_SIZE,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    typeFilter,
    setTypeFilter,
    statusFilter,
    setStatusFilter,
    records: [] as Record<string, unknown>[],
    totalCount: 0,
    loading: false,
    error: null as string | null,
    refetchList: noopRefetch,
    handleSort,
    ready,
    hasActiveFilters,
    clearAllFilters,
  };
}
