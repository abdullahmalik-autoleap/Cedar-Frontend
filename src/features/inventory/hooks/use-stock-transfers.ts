"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { INVENTORY_PAGE_SIZE } from "@/features/inventory/lib/inventory-constants";

const MOCK_RECORDS: unknown[] = [];

export function useStockTransfers(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("code");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, statusFilter]);

  useMemo(
    () => ({
      limit: INVENTORY_PAGE_SIZE,
      skip: page * INVENTORY_PAGE_SIZE,
      sort: sortField,
      order: sortOrder,
      search: debouncedSearch,
      activeStatus: statusFilter,
    }),
    [page, sortField, sortOrder, debouncedSearch, statusFilter]
  );

  const ready = !locationLoading && selectedShopId != null;

  const records = MOCK_RECORDS;
  const totalCount = 0;
  const error = null;

  function handleSort(field: string) {
    if (field === sortField) {
      setSortOrder((o) => (o === 1 ? -1 : 1));
    } else {
      setSortField(field);
      setSortOrder(1);
    }
    setPage(0);
  }

  return {
    PAGE_SIZE: INVENTORY_PAGE_SIZE,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    sortField,
    sortOrder,
    records,
    totalCount,
    loading: false,
    error,
    refetchList: () => Promise.resolve(),
    handleSort,
    ready,
  };
}
