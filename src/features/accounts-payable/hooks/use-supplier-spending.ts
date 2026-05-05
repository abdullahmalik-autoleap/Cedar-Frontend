"use client";

import { endOfMonth, format, startOfMonth } from "date-fns";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { AP_PAGE_SIZE } from "@/features/accounts-payable/lib/ap-constants";
import type { SupplierSummaryRecord } from "@/features/accounts-payable/types";

export type SupplierSpendingTypeFilter = "all" | "internal" | "online";

/** REQUESTS-4617 — filter rows by `supplierSource` when API provides it. */
export type SupplierInventoryStockFilter = "all" | "inventory" | "nonInventory";

const SPENDING_WIDE_FETCH_LIMIT = 10000;

function matchesInventoryStock(
  row: SupplierSummaryRecord,
  filter: SupplierInventoryStockFilter
): boolean {
  if (filter === "all") return true;
  const src = (row.supplierSource ?? "").toLowerCase();
  const isInventoryLike =
    src.includes("inventory") || src === "stock" || src === "stocked";
  if (filter === "inventory") return isInventoryLike;
  return !isInventoryLike;
}

function pickSpendingSortValue(
  r: SupplierSummaryRecord,
  field: string
): string | number | boolean {
  switch (field) {
    case "supplierName":
    case "name":
      return r.supplierName.toLowerCase();
    case "supplierSource":
      return (r.supplierSource ?? "").toLowerCase();
    case "supplierStatus":
      return r.supplierStatus === true ? 1 : 0;
    case "itemValue":
      return r.itemValue;
    case "itemReturn":
      return r.itemReturn;
    case "itemCore":
      return r.itemCore;
    case "itemTax":
      return r.itemTax;
    case "netValue":
      return r.netValue;
    default:
      return r.netValue;
  }
}

function compareSpendingRecords(
  a: SupplierSummaryRecord,
  b: SupplierSummaryRecord,
  field: string,
  order: 1 | -1
): number {
  const dir = order;
  const av = pickSpendingSortValue(a, field);
  const bv = pickSpendingSortValue(b, field);
  if (typeof av === "string" && typeof bv === "string") {
    const c = av.localeCompare(bv, undefined, { sensitivity: "base" });
    if (c === 0) return 0;
    return c * dir;
  }
  const an = typeof av === "number" ? av : 0;
  const bn = typeof bv === "number" ? bv : 0;
  if (an === bn) return 0;
  return an < bn ? -1 * dir : 1 * dir;
}

const MOCK_RECORDS: SupplierSummaryRecord[] = [];

export function useSupplierSpending(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean
) {
  const [startDate, setStartDate] = useState(() =>
    format(startOfMonth(new Date()), "yyyy-MM-dd")
  );
  const [endDate, setEndDate] = useState(() =>
    format(endOfMonth(new Date()), "yyyy-MM-dd")
  );
  const [supplierTypeFilter, setSupplierTypeFilter] =
    useState<SupplierSpendingTypeFilter>("all");
  const [inventoryStockFilter, setInventoryStockFilter] =
    useState<SupplierInventoryStockFilter>("all");
  const [paymentTerm, setPaymentTerm] = useState("");
  const [orderingStatus, setOrderingStatus] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("netValue");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  const useClientPaging = inventoryStockFilter !== "all";

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [
    debouncedSearch,
    supplierTypeFilter,
    startDate,
    endDate,
    paymentTerm,
    orderingStatus,
    inventoryStockFilter,
  ]);

  const filteredRecords = useMemo(() => {
    return MOCK_RECORDS.filter((r) => matchesInventoryStock(r, inventoryStockFilter));
  }, [inventoryStockFilter]);

  const sortedFiltered = useMemo(() => {
    if (!useClientPaging) return filteredRecords;
    const copy = [...filteredRecords];
    copy.sort((a, b) => compareSpendingRecords(a, b, sortField, sortOrder));
    return copy;
  }, [filteredRecords, useClientPaging, sortField, sortOrder]);

  const records = useMemo(() => {
    if (!useClientPaging) return filteredRecords;
    const start = page * AP_PAGE_SIZE;
    return sortedFiltered.slice(start, start + AP_PAGE_SIZE);
  }, [filteredRecords, sortedFiltered, useClientPaging, page]);

  const totalCount = useClientPaging ? sortedFiltered.length : 0;

  const topForChart = useMemo(() => {
    const base = useClientPaging ? sortedFiltered : filteredRecords;
    return [...base]
      .sort((a, b) => b.netValue - a.netValue)
      .slice(0, 10)
      .map((r) => ({ name: r.supplierName, netSpend: r.netValue }));
  }, [useClientPaging, sortedFiltered, filteredRecords]);

  const fetchExportRows = useCallback(
    async (): Promise<SupplierSummaryRecord[]> => {
      return [...sortedFiltered];
    },
    [sortedFiltered]
  );

  function handleSort(field: string) {
    if (field === sortField) {
      setSortOrder((o) => (o === 1 ? -1 : 1));
    } else {
      setSortField(field);
      setSortOrder(field === "supplierName" || field === "name" ? 1 : -1);
    }
    setPage(0);
  }

  return {
    PAGE_SIZE: AP_PAGE_SIZE,
    SPENDING_WIDE_FETCH_LIMIT,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    supplierTypeFilter,
    setSupplierTypeFilter,
    inventoryStockFilter,
    setInventoryStockFilter,
    paymentTerm,
    setPaymentTerm,
    orderingStatus,
    setOrderingStatus,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    records,
    totalCount,
    aggregate: null,
    topForChart,
    fetchExportRows,
    useClientPaging,
    loading: false,
    error: null,
    refetch: () => Promise.resolve(),
    handleSort,
    ready: true,
  };
}
