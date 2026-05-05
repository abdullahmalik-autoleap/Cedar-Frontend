"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getCatalogItems } from "../lib/mock-api";
import type { CatalogItem, CatalogItemsActiveStatusQuery } from "../lib/mock-types";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import type {
  ServiceAddCatalogRow,
  ServiceAddTypeFilter,
} from "../lib/service-add-line-types";

const SEARCH_LIMIT = 20;
/** Exported for add-line UI: same threshold as catalog search. */
export const LINE_ITEM_SEARCH_MIN_LENGTH = 2;

interface UseLineItemSearchArgs {
  query: string;
  typeFilter: ServiceAddTypeFilter;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

interface UseLineItemSearchResult {
  query: string;
  rows: ServiceAddCatalogRow[];
  isLoading: boolean;
  /** Live query has enough characters but debounce has not caught up yet. */
  isPendingDebounce: boolean;
  isError: boolean;
  errorMessage: string | null;
}

interface ParsedSearchInput {
  query: string;
  forcedType: ServiceAddTypeFilter | null;
}

function normalizeDefaultQty(value: number | null | undefined): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  const nextValue = Math.round(value);
  return nextValue >= 1 ? nextValue : undefined;
}

function parseSearchInput(query: string): ParsedSearchInput {
  const trimmed = query.trim();
  const match = /^([plfd]):\s*(.*)$/i.exec(trimmed);
  if (!match) {
    return { query: trimmed, forcedType: null };
  }

  const prefix = match[1]?.toLowerCase();
  const nextQuery = match[2]?.trim() ?? "";
  if (prefix === "p") {
    return { query: nextQuery, forcedType: "part" };
  }
  if (prefix === "l") {
    return { query: nextQuery, forcedType: "labor" };
  }
  if (prefix === "f") {
    return { query: nextQuery, forcedType: "fee" };
  }
  if (prefix === "d") {
    return { query: nextQuery, forcedType: "discount" };
  }

  return { query: trimmed, forcedType: null };
}

/** True when the parsed search text is long enough to run a catalog search (prefixes like `p:` excluded). */
export function isLineItemSearchQueryActive(rawQuery: string): boolean {
  const parsed = parseSearchInput(rawQuery.trim());
  return parsed.query.length >= LINE_ITEM_SEARCH_MIN_LENGTH;
}

function mapItemRow(row: CatalogItem): ServiceAddCatalogRow {
  const catalogKind =
    row.type === "labor"
      ? "labor"
      : row.type === "hazmatFee"
        ? "fee"
        : row.type === "discount"
          ? "discount"
          : "part";
  const discountType = row.discountType === "value" ? "value" : row.discountType === "percentage" ? "percentage" : undefined;
  const discountValue =
    typeof row.discountValue === "number" && Number.isFinite(row.discountValue) ? row.discountValue : undefined;
  const unitPrice =
    catalogKind === "discount"
      ? discountType === "value"
        ? discountValue ?? 0
        : 0
      : typeof row.price === "number"
        ? row.price
        : row.shopDetails && row.shopDetails.length > 0 && typeof row.shopDetails[0]?.price === "number"
          ? row.shopDetails[0].price
          : 0;

  return {
    id: row._id,
    catalogKind,
    lineItemType: catalogKind,
    title: row.title?.trim() || row._id,
    titleFr: row.titleFR?.trim() || undefined,
    code: row.code?.trim() || undefined,
    brand: row.brand?.trim() || undefined,
    categoryId: row.category?._id ?? row.category?.categoryId,
    onHandQty:
      row.shopDetails && row.shopDetails.length > 0
        ? row.shopDetails[0]?.maxQuantity
        : undefined,
    defaultQty: catalogKind === "part" ? normalizeDefaultQty(row.count) : undefined,
    cost: typeof row.cost === "number" ? row.cost : undefined,
    unitPrice,
    isTaxable: row.isTaxable ?? (catalogKind === "discount" ? false : true),
    discountOn: row.discountOn,
    discountType,
    discountValue,
    source: row,
  };
}

// TODO(ALP-24583): swap `/items` lookups to PartsTech catalog API when the migration lands.
export function useLineItemSearch({
  query,
  typeFilter,
  companyId,
  shopId,
  enabled = true,
}: UseLineItemSearchArgs): UseLineItemSearchResult {
  const debouncedRawQuery = useDebouncedValue(query.trim(), 300);
  const parsed = useMemo(() => parseSearchInput(debouncedRawQuery), [debouncedRawQuery]);
  const debouncedQuery = parsed.query;
  const effectiveType = parsed.forcedType ?? typeFilter;

  const canSearch =
    enabled && shopId != null && debouncedQuery.length >= LINE_ITEM_SEARCH_MIN_LENGTH;

  const partParams = useMemo(
    () => ({
      limit: SEARCH_LIMIT,
      page: 1,
      sort: "title",
      order: 1 as const,
      search: debouncedQuery,
      activeStatus: "true" as CatalogItemsActiveStatusQuery,
      stocked: "all",
    }),
    [debouncedQuery]
  );

  const lineItemQuery = useQuery({
    queryKey: [
      "repair-orders",
      "line-item-search",
      effectiveType,
      debouncedQuery,
      companyId,
      shopId,
    ],
    queryFn: async (): Promise<ServiceAddCatalogRow[]> => {
      const shouldLoadParts = effectiveType === "all" || effectiveType === "part";
      const shouldLoadLabor = effectiveType === "all" || effectiveType === "labor";
      const shouldLoadFees = effectiveType === "all" || effectiveType === "fee";
      const shouldLoadDiscounts = effectiveType === "all" || effectiveType === "discount";

      const [partsResult, laborResult, feesResult, discountsResult] = await Promise.all([
        shouldLoadParts
          ? getCatalogItems({ ...partParams, type: "part" }, companyId, shopId)
          : Promise.resolve(null),
        shouldLoadLabor
          ? getCatalogItems({ ...partParams, type: "labor" }, companyId, shopId)
          : Promise.resolve(null),
        shouldLoadFees
          ? getCatalogItems({ ...partParams, type: "hazmatFee" }, companyId, shopId)
          : Promise.resolve(null),
        shouldLoadDiscounts
          ? getCatalogItems({ ...partParams, type: "discount" }, companyId, shopId)
          : Promise.resolve(null),
      ]);

      const parts = (partsResult?.records ?? []).map(mapItemRow);
      const labor = (laborResult?.records ?? []).map(mapItemRow);
      const fees = (feesResult?.records ?? []).map(mapItemRow);
      const discounts = (discountsResult?.records ?? []).map(mapItemRow);

      return [...parts, ...labor, ...fees, ...discounts];
    },
    enabled: canSearch,
    placeholderData: (previous) => previous,
  });

  const isPendingDebounce =
    enabled &&
    shopId != null &&
    isLineItemSearchQueryActive(query) &&
    query.trim() !== debouncedRawQuery.trim();

  return {
    query: debouncedQuery,
    rows: lineItemQuery.data ?? [],
    isLoading: lineItemQuery.isFetching,
    isPendingDebounce,
    isError: lineItemQuery.isError,
    errorMessage:
      lineItemQuery.isError && lineItemQuery.error instanceof Error
        ? lineItemQuery.error.message
        : lineItemQuery.isError
          ? "Search failed"
          : null,
  };
}
