"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { INVENTORY_PAGE_SIZE } from "@/features/inventory/lib/inventory-constants";
import type { InventoryReturnRecord, ReturnRefundFormValues } from "@/features/inventory/types";

import { useReturnStatusMutation } from "./use-return-status-mutation";

export type ReturnTabType = "inventory" | "ro";

export const RETURN_STATUS_OPTIONS = [
  "shipped",
  "delivered",
  "refunded",
  "markedForReturn",
] as const;

export type ReturnStatusValue = (typeof RETURN_STATUS_OPTIONS)[number];

/**
 * Returns tab — list filters, sort, pagination, and return-status mutation.
 * Slightly above the hook line guideline because list params and mutation share
 * the same location scope and page-reset behavior.
 */
export function useInventoryReturns(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [returnTab, setReturnTab] = useState<ReturnTabType>("inventory");
  const [selectedStatuses, setSelectedStatuses] = useState<Set<ReturnStatusValue>>(new Set());
  const [selectedSuppliers, setSelectedSuppliers] = useState<Set<string>>(new Set());

  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("itemReturnDate");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, selectedSuppliers, returnTab, selectedStatuses]);

  function toggleStatus(status: ReturnStatusValue) {
    setSelectedStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }

  function toggleSupplier(name: string) {
    setSelectedSuppliers((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  useMemo(
    () => ({
      limit: INVENTORY_PAGE_SIZE,
      skip: page * INVENTORY_PAGE_SIZE,
      sort: sortField,
      order: sortOrder,
      search: debouncedSearch,
      returnType: returnTab === "inventory" ? "inventory" : "",
      returnStatus: selectedStatuses.size > 0 ? [...selectedStatuses] : undefined,
      suppliers: selectedSuppliers.size > 0 ? [...selectedSuppliers] : undefined,
    }),
    [page, sortField, sortOrder, debouncedSearch, selectedSuppliers, returnTab, selectedStatuses]
  );

  const ready = !locationLoading && selectedShopId != null;

  const records: InventoryReturnRecord[] = [];
  const totalCount = 0;

  const statusMutation = useReturnStatusMutation(selectedCompanyId, selectedShopId);

  const changeReturnStatus = useCallback(
    (recordId: string, next: "shipped" | "delivered") => {
      statusMutation.mutate({ recordId, next });
    },
    [statusMutation]
  );

  const completeReturnRefund = useCallback(
    (
      record: InventoryReturnRecord,
      refund: ReturnRefundFormValues,
      onSuccess?: () => void
    ) => {
      statusMutation.mutate(
        { recordId: record._id, next: "refunded", record, refund },
        { onSuccess: () => onSuccess?.() }
      );
    },
    [statusMutation]
  );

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
    selectedSuppliers,
    toggleSupplier,
    returnTab,
    setReturnTab,
    selectedStatuses,
    toggleStatus,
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
    changeReturnStatus,
    completeReturnRefund,
    returnStatusMutationPending: statusMutation.isPending,
  };
}
