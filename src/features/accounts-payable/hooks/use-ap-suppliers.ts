"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AP_PAGE_SIZE } from "@/features/accounts-payable/lib/ap-constants";
import type { CatalogSupplierRow } from "@/features/accounts-payable/types";

const MOCK_RECORDS: CatalogSupplierRow[] = [];

export function useApSuppliers(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [activeOnly, setActiveOnly] = useState(true);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, activeOnly]);

  const records = useMemo(() => MOCK_RECORDS, []);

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
    PAGE_SIZE: AP_PAGE_SIZE,
    search,
    setSearch,
    activeOnly,
    setActiveOnly,
    page,
    setPage,
    sortField,
    sortOrder,
    records,
    totalCount: 0,
    loading: false,
    error: null,
    refetchList: () => Promise.resolve(),
    handleSort,
    ready: true,
  };
}
