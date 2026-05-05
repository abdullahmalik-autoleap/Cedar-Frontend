"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CATALOG_PAGE_SIZE } from "@/features/catalog/lib/catalog-constants";

const noopRefetch = async () => ({ data: undefined });

export function useCatalogServices(
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [itemToolbarTagIds, setItemToolbarTagIds] = useState<string[]>([]);
  const [itemStatusIncludeActive, setItemStatusIncludeActive] = useState(true);
  const [itemStatusIncludeInactive, setItemStatusIncludeInactive] = useState(true);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState("title");
  const [sortOrder, setSortOrder] = useState<1 | -1>(1);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [debouncedSearch, itemStatusIncludeActive, itemStatusIncludeInactive, itemToolbarTagIds]);

  const ready = !locationLoading && selectedShopId != null;

  const handleSort = useCallback((field: string) => {
    setSortField((current) => {
      if (current === field) {
        setSortOrder((o) => (o === 1 ? -1 : 1));
        return current;
      }
      setSortOrder(1);
      return field;
    });
    setPage(0);
  }, []);

  function toggleItemToolbarTag(tagId: string, selected: boolean) {
    setItemToolbarTagIds((prev) => {
      if (selected) return prev.includes(tagId) ? prev : [...prev, tagId];
      return prev.filter((id) => id !== tagId);
    });
  }

  return {
    PAGE_SIZE: CATALOG_PAGE_SIZE,
    search,
    setSearch,
    itemToolbarTagIds,
    toggleItemToolbarTag,
    itemStatusIncludeActive,
    setItemStatusIncludeActive,
    itemStatusIncludeInactive,
    setItemStatusIncludeInactive,
    page,
    setPage,
    sortField,
    sortOrder,
    records: [] as Record<string, unknown>[],
    totalCount: 0,
    loading: false,
    error: null as string | null,
    refetchList: noopRefetch,
    handleSort,
    ready,
  };
}
