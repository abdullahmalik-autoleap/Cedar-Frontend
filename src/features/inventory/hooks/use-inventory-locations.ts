"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { CreateLocationBody } from "@/features/inventory/types";
import { INVENTORY_PAGE_SIZE } from "@/features/inventory/lib/inventory-constants";

/** "all" → omit the filter; "active" → true; "inactive" → false */
export type LocationActiveFilter = "all" | "active" | "inactive";

const MOCK_RECORDS: unknown[] = [];

export function useInventoryLocations(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [activeFilter, setActiveFilter] = useState<LocationActiveFilter>("all");
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("warehouse");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, activeFilter]);

  const activeStatus =
    activeFilter === "active" ? true : activeFilter === "inactive" ? false : undefined;

  useMemo(
    () => ({
      limit: INVENTORY_PAGE_SIZE,
      skip: page * INVENTORY_PAGE_SIZE,
      sort: sortField,
      order: sortOrder,
      search: debouncedSearch,
      ...(activeStatus !== undefined ? { activeStatus } : {}),
    }),
    [page, sortField, sortOrder, debouncedSearch, activeStatus]
  );

  const ready = !locationLoading && selectedShopId != null;

  const records = MOCK_RECORDS;
  const totalCount = 0;
  const error = null;

  const createMutation = {
    mutate: (_body: CreateLocationBody) => {},
    mutateAsync: async (_body: CreateLocationBody) => ({}),
    isPending: false,
    isError: false,
    error: null,
    reset: () => {},
  };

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
    activeFilter,
    setActiveFilter,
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
    createMutation,
  };
}
