"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { INVENTORY_PAGE_SIZE } from "@/features/inventory/lib/inventory-constants";
import type { InventoryStockRecord, StockHealthFilter } from "@/features/inventory/types";

const DEBOUNCE_MS = 300;

function matchesStockHealth(
  row: InventoryStockRecord,
  filter: StockHealthFilter
): boolean {
  if (!filter) return true;
  if (filter === "outOfStock") return row.countAvailable <= 0;
  if (filter === "lowStock")
    return row.restockLevel > 0 && row.countAvailable > 0 && row.countAvailable <= row.restockLevel;
  return row.countAvailable > 0;
}

const MOCK_RECORDS: InventoryStockRecord[] = [];

export function useInventoryStock(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean,
  typeFilter: string
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [supplier, setSupplier] = useState("");
  const [debouncedSupplier, setDebouncedSupplier] = useState("");
  const supplierTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [activeStatus, setActiveStatus] = useState<boolean>(true);
  const [stockHealth, setStockHealth] = useState<StockHealthFilter>("");
  const [category, setCategory] = useState("");

  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("title");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, DEBOUNCE_MS);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    supplierTimerRef.current = setTimeout(() => {
      setDebouncedSupplier(supplier.trim());
    }, DEBOUNCE_MS);
    return () => clearTimeout(supplierTimerRef.current);
  }, [supplier]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, activeStatus, debouncedSupplier, stockHealth, category]);

  useMemo(
    () => ({
      limit: INVENTORY_PAGE_SIZE,
      skip: page * INVENTORY_PAGE_SIZE,
      sort: sortField,
      order: sortOrder,
      search: debouncedSearch,
      activeStatus,
      supplier: debouncedSupplier,
    }),
    [page, sortField, sortOrder, debouncedSearch, activeStatus, debouncedSupplier]
  );

  const ready = !locationLoading && selectedShopId != null;

  const rawRecords = MOCK_RECORDS;
  const totalCount = 0;

  const records = useMemo(() => {
    let filtered = rawRecords;

    if (typeFilter) {
      const lowerType = typeFilter.toLowerCase();
      filtered = filtered.filter(
        (r) => (r.type ?? "").toLowerCase() === lowerType
      );
    }

    if (stockHealth) {
      filtered = filtered.filter((r) => matchesStockHealth(r, stockHealth));
    }

    if (category) {
      const lower = category.toLowerCase();
      filtered = filtered.filter((r) =>
        (r.category ?? "").toLowerCase().includes(lower)
      );
    }

    return filtered;
  }, [rawRecords, typeFilter, stockHealth, category]);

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
    activeStatus,
    setActiveStatus,
    supplier,
    setSupplier,
    stockHealth,
    setStockHealth,
    category,
    setCategory,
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
