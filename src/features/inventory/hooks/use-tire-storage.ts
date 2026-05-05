"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { INVENTORY_PAGE_SIZE } from "@/features/inventory/lib/inventory-constants";

const MOCK_RECORDS: unknown[] = [];

export function useTireStorage(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [storageStatus, setStorageStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("storageStatus");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, storageStatus]);

  // Keep listParams for potential future re-integration
  useMemo(
    () => ({
      limit: INVENTORY_PAGE_SIZE,
      offset: page + 1,
      sortField,
      sortOrder,
      search: debouncedSearch,
      storageStatus,
    }),
    [page, sortField, sortOrder, debouncedSearch, storageStatus]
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
    storageStatus,
    setStorageStatus,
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
