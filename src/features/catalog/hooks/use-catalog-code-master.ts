"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { CATALOG_PAGE_SIZE } from "@/features/catalog/lib/catalog-constants";
import type { CategoryCatalogItemFilter } from "@/features/catalog/lib/category-catalog-item-filter";
import type { CatalogTabId } from "@/features/catalog/types";

const noopRefetch = async () => ({ data: undefined });

export function useCatalogCodeMasterList(
  tab: Extract<CatalogTabId, "categories" | "salesCodes">,
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [categoryItemType, setCategoryItemType] = useState<CategoryCatalogItemFilter>("part");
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
  }, [debouncedSearch, tab, categoryItemType]);

  useEffect(() => {
    setCategoryItemType("part");
  }, [tab]);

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

  return {
    PAGE_SIZE: CATALOG_PAGE_SIZE,
    search,
    setSearch,
    categoryItemType,
    setCategoryItemType,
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
