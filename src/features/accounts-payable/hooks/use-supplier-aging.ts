"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AP_PAGE_SIZE } from "@/features/accounts-payable/lib/ap-constants";
import type { SupplierAgingRecord } from "@/features/accounts-payable/types";

export type SupplierAgingScope = "all" | "partsInternal" | "sublet";

export const SUPPLIER_AGING_FETCH_LIMIT = 10000;

function compareAgingRecords(
  a: SupplierAgingRecord,
  b: SupplierAgingRecord,
  field: string,
  order: 1 | -1
): number {
  const dir = order;
  const av = pickSortValue(a, field);
  const bv = pickSortValue(b, field);
  if (typeof av === "string" && typeof bv === "string") {
    return av.localeCompare(bv, undefined, { sensitivity: "base" }) * dir;
  }
  const an = typeof av === "number" ? av : 0;
  const bn = typeof bv === "number" ? bv : 0;
  if (an === bn) return 0;
  return an < bn ? -1 * dir : 1 * dir;
}

function pickSortValue(
  r: SupplierAgingRecord,
  field: string
): string | number {
  switch (field) {
    case "supplier":
      return r.supplier;
    case "type":
      return r.type;
    case "total":
      return r.total;
    case "notDue":
      return r.notDue;
    case "firstMonth":
      return r.firstMonth;
    case "secondMonth":
      return r.secondMonth;
    case "MoreThanTwoMonths":
      return r.MoreThanTwoMonths;
    case "unpaidPos":
      return r.unpaidPos;
    case "paidPos":
      return r.paidPos;
    default:
      return r.total;
  }
}

const MOCK_RECORDS: SupplierAgingRecord[] = [];

export function useSupplierAging(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean
) {
  const [scope, setScope] = useState<SupplierAgingScope>("partsInternal");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("supplier");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, scope]);

  const sortedFiltered = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered =
      q === ""
        ? MOCK_RECORDS
        : MOCK_RECORDS.filter((r) => r.supplier.toLowerCase().includes(q));
    const copy = [...filtered];
    copy.sort((a, b) => compareAgingRecords(a, b, sortField, sortOrder));
    return copy;
  }, [debouncedSearch, sortField, sortOrder]);

  const paginatedRecords = useMemo(() => {
    const start = page * AP_PAGE_SIZE;
    return sortedFiltered.slice(start, start + AP_PAGE_SIZE);
  }, [sortedFiltered, page]);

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
    FETCH_LIMIT: SUPPLIER_AGING_FETCH_LIMIT,
    mayBeTruncated: false,
    scope,
    setScope,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    records: paginatedRecords,
    allFilteredRecords: sortedFiltered,
    topSuppliersForChart: sortedFiltered.slice(0, 10),
    totalFilteredCount: sortedFiltered.length,
    aggregate: null,
    loading: false,
    error: null,
    refetch: () => Promise.resolve(),
    handleSort,
    ready: true,
  };
}
