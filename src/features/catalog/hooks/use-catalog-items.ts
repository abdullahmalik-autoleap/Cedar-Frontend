"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  CATALOG_DISCOUNT_LIST_PAGE_SIZE,
  CATALOG_PAGE_SIZE,
  defaultSortForCatalogItemTab,
} from "@/features/catalog/lib/catalog-constants";
import {
  discountTypeQueryFromSelections,
  type CatalogDiscountTypeToggle,
} from "@/features/catalog/lib/discount-filter-options";
import {
  catalogDiscountListScopeToActiveStatusQuery,
  catalogItemStatusFromIncludeFlags,
  type CatalogDiscountListScope,
} from "@/features/catalog/lib/discount-list-scope";
import type { CatalogItemTabId } from "@/features/catalog/types";
import { tabToItemApiType } from "@/features/catalog/types";

const noopRefetch = async () => ({ data: undefined });

export function useCatalogItems(
  tab: CatalogItemTabId,
  selectedCompanyId: string | null,
  selectedShopId: string | null,
  locationLoading: boolean
) {
  const pageSize =
    tab === "discounts" ? CATALOG_DISCOUNT_LIST_PAGE_SIZE : CATALOG_PAGE_SIZE;
  const itemType = tabToItemApiType(tab);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [activeOnly, setActiveOnly] = useState(true);
  const [discountListScope, setDiscountListScope] = useState<CatalogDiscountListScope>("all");
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState(() => defaultSortForCatalogItemTab(tab));
  const [sortOrder, setSortOrder] = useState<1 | -1>(
    tab === "tires" || tab === "parts" ? -1 : 1
  );
  const [discountOnFilter, setDiscountOnFilter] = useState("all");
  const [discountTypeSelections, setDiscountTypeSelections] = useState<CatalogDiscountTypeToggle[]>([]);
  const [discountCategoryId, setDiscountCategoryId] = useState("");
  const [discountTagIds, setDiscountTagIds] = useState<string[]>([]);
  const [itemToolbarTagIds, setItemToolbarTagIds] = useState<string[]>([]);
  const [itemToolbarStatusScope, setItemToolbarStatusScope] = useState<CatalogDiscountListScope>("all");
  const [partMotorFilter, setPartMotorFilter] = useState<"all" | "motor">("all");
  const [itemStatusIncludeActive, setItemStatusIncludeActive] = useState(true);
  const [itemStatusIncludeInactive, setItemStatusIncludeInactive] = useState(true);

  useEffect(() => {
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(searchTimerRef.current);
  }, [search]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [
    debouncedSearch,
    activeOnly,
    tab,
    discountListScope,
    itemToolbarStatusScope,
    itemStatusIncludeActive,
    itemStatusIncludeInactive,
  ]);

  useEffect(() => {
    setDiscountOnFilter("all");
    setDiscountTypeSelections([]);
    setDiscountCategoryId("");
    setDiscountTagIds([]);
    setDiscountListScope("all");
    setItemToolbarTagIds([]);
    setItemToolbarStatusScope("all");
    setPartMotorFilter("all");
    setItemStatusIncludeActive(true);
    setItemStatusIncludeInactive(true);
  }, [tab]);

  useEffect(() => {
    queueMicrotask(() => setPage(0));
  }, [
    discountOnFilter,
    discountTypeSelections,
    discountCategoryId,
    discountTagIds,
    itemToolbarTagIds,
    itemToolbarStatusScope,
    partMotorFilter,
    itemStatusIncludeActive,
    itemStatusIncludeInactive,
  ]);

  // Keep listParams computation for filter/sort logic (unused until API reconnected)
  void useMemo(() => {
    const isLaborOrParts = tab === "labor" || tab === "parts";
    const isCheckboxStatusItems =
      tab === "tires" || tab === "tireStorage" || tab === "hazmatFees" || tab === "bundles";
    if (tab === "discounts") {
      catalogDiscountListScopeToActiveStatusQuery(discountListScope);
    } else if (isLaborOrParts) {
      catalogDiscountListScopeToActiveStatusQuery(itemToolbarStatusScope);
    } else if (isCheckboxStatusItems) {
      catalogItemStatusFromIncludeFlags(itemStatusIncludeActive, itemStatusIncludeInactive);
    }
    discountTypeQueryFromSelections(discountTypeSelections);
  }, [
    tab,
    discountListScope,
    itemToolbarStatusScope,
    itemStatusIncludeActive,
    itemStatusIncludeInactive,
    discountTypeSelections,
  ]);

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

  function toggleDiscountTag(tagId: string, selected: boolean) {
    setDiscountTagIds((prev) => {
      if (selected) return prev.includes(tagId) ? prev : [...prev, tagId];
      return prev.filter((id) => id !== tagId);
    });
  }

  function resetDiscountFilters() {
    setDiscountOnFilter("all");
    setDiscountTypeSelections([]);
    setDiscountCategoryId("");
    setDiscountTagIds([]);
  }

  function toggleDiscountTypeSelection(key: CatalogDiscountTypeToggle, selected: boolean) {
    setDiscountTypeSelections((prev) => {
      if (selected) return prev.includes(key) ? prev : [...prev, key];
      return prev.filter((k) => k !== key);
    });
  }

  function toggleItemToolbarTag(tagId: string, selected: boolean) {
    setItemToolbarTagIds((prev) => {
      if (selected) return prev.includes(tagId) ? prev : [...prev, tagId];
      return prev.filter((id) => id !== tagId);
    });
  }

  return {
    PAGE_SIZE: pageSize,
    search,
    setSearch,
    activeOnly,
    setActiveOnly,
    discountListScope,
    setDiscountListScope,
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
    itemType,
    discountOnFilter,
    setDiscountOnFilter,
    discountTypeSelections,
    toggleDiscountTypeSelection,
    discountCategoryId,
    setDiscountCategoryId,
    discountTagIds,
    toggleDiscountTag,
    resetDiscountFilters,
    itemToolbarTagIds,
    toggleItemToolbarTag,
    itemToolbarStatusScope,
    setItemToolbarStatusScope,
    partMotorFilter,
    setPartMotorFilter,
    itemStatusIncludeActive,
    setItemStatusIncludeActive,
    itemStatusIncludeInactive,
    setItemStatusIncludeInactive,
  };
}
