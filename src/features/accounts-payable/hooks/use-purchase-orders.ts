"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AP_PAGE_SIZE } from "@/features/accounts-payable/lib/ap-constants";
import type { OrderSource } from "@/features/accounts-payable/types";

import type { TaggedPurchaseOrderRow } from "@/features/accounts-payable/lib/merge-purchase-order-lists";

export function usePurchaseOrders(
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean,
  initialSupplierSearch?: string | null
) {
  const [search, setSearch] = useState(() =>
    initialSupplierSearch != null && initialSupplierSearch !== ""
      ? decodeURIComponent(initialSupplierSearch)
      : ""
  );
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("dateOrdered");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);
  const [statusFilter, setStatusFilter] = useState("");
  const [payableStatusFilter, setPayableStatusFilter] = useState("");
  const [itemTypeFilter, setItemTypeFilter] = useState("");
  const [orderSource, setOrderSource] = useState<OrderSource>("all");

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, statusFilter, payableStatusFilter, itemTypeFilter, orderSource]);

  const records = useMemo<TaggedPurchaseOrderRow[]>(() => {
    return [];
  }, [orderSource, debouncedSearch, sortField, sortOrder, page]);

  function handleSort(field: string) {
    if (field === sortField) {
      setSortOrder((o) => (o === 1 ? -1 : 1));
    } else {
      setSortField(field);
      setSortOrder(-1);
    }
    setPage(0);
  }

  async function refetchList() {
    await Promise.resolve();
  }

  return {
    PAGE_SIZE: AP_PAGE_SIZE,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    statusFilter,
    setStatusFilter,
    payableStatusFilter,
    setPayableStatusFilter,
    itemTypeFilter,
    setItemTypeFilter,
    orderSource,
    setOrderSource,
    showSourceColumn: orderSource === "all",
    records,
    totalCount: 0,
    loading: false,
    initialLoading: false,
    error: null,
    refetchList,
    handleSort,
    ready: true,
  };
}
