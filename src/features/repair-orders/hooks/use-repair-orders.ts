"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";

import { getRepairOrders, type GetRepairOrdersParams } from "../lib/mock-api";
import { getWorkboardStructure } from "../lib/mock-api";
import { repairOrderKeys } from "../lib/mock-query-keys";
import { workboardKeys } from "../lib/mock-query-keys";
import { DEFAULT_LIST_PAGE_SIZE } from "@/shared/lib/default-list-page-size";

import type { RoFilters } from "../types";
import { serializeRoFilters } from "../types";

const RO_PAGE_SIZE = DEFAULT_LIST_PAGE_SIZE;

function formatLocalDateIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function defaultStartDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return formatLocalDateIso(d);
}

function defaultEndDate(): string {
  return formatLocalDateIso(new Date());
}

export function useRepairOrders(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean,
  filters: RoFilters,
  initialSearch = ""
) {
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(() => initialSearch.trim());
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("start");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, startDate, endDate, filters]);

  const ready = !locationLoading && selectedShopId != null;

  const structureQuery = useQuery({
    queryKey: workboardKeys.structure(selectedCompanyId, selectedShopId),
    queryFn: () => getWorkboardStructure(selectedCompanyId, selectedShopId),
    enabled: ready,
    staleTime: 5 * 60 * 1000,
  });

  const allTags = structureQuery.data?.tags ?? [];
  const workflows = structureQuery.data?.kanban ?? [];

  const filterParams = useMemo(
    () => serializeRoFilters(filters),
    [filters]
  );

  const listParams = useMemo<GetRepairOrdersParams>(() => ({
    page: page + 1,
    limit: RO_PAGE_SIZE,
    startDate,
    endDate,
    searchQuery: debouncedSearch,
    filterParams,
  }), [page, startDate, endDate, debouncedSearch, filterParams]);

  const queryKeyParams = useMemo(() => ({
    page: page + 1,
    limit: RO_PAGE_SIZE,
    startDate,
    endDate,
    searchQuery: debouncedSearch,
  }), [page, startDate, endDate, debouncedSearch]);

  const listQuery = useQuery({
    queryKey: repairOrderKeys.list(queryKeyParams, filters, selectedCompanyId, selectedShopId),
    queryFn: () => getRepairOrders(listParams, selectedCompanyId, selectedShopId),
    enabled: ready,
  });

  const records = listQuery.data?.records ?? [];
  const totalCount = listQuery.data?.metaData?.totalRecords ?? 0;
  const loading = listQuery.isFetching;

  const error =
    listQuery.isError && listQuery.error instanceof Error
      ? listQuery.error.message
      : listQuery.isError
        ? "Error"
        : null;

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
    await listQuery.refetch();
  }

  return {
    PAGE_SIZE: RO_PAGE_SIZE,
    search,
    setSearch,
    page,
    setPage,
    sortField,
    sortOrder,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    records,
    totalCount,
    loading,
    error,
    refetchList,
    handleSort,
    ready,
    techs: structureQuery.data?.techs ?? [],
    tags: allTags,
    workflows,
  };
}
