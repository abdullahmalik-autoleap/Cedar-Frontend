"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getCatalogServices } from "../lib/mock-api";
import type { CatalogItemsActiveStatusQuery, CatalogServiceRow } from "../lib/mock-types";
import { catalogKeys } from "../lib/mock-query-keys";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

import { getCatalogEnterpriseParam } from "@/features/catalog/lib/catalog-constants";

const SEARCH_LIMIT = 15;
const SEARCH_MIN_LENGTH = 2;

interface UseServiceSearchArgs {
  query: string;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

interface UseServiceSearchResult {
  query: string;
  rows: CatalogServiceRow[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
}

export function useServiceSearch({
  query,
  companyId,
  shopId,
  enabled = true,
}: UseServiceSearchArgs): UseServiceSearchResult {
  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  const searchEnabled = enabled && shopId != null && debouncedQuery.length >= SEARCH_MIN_LENGTH;

  const params = useMemo(
    () => ({
      limit: SEARCH_LIMIT,
      page: 1,
      sort: "title",
      order: 1 as const,
      sortField: "title",
      sortOrder: 1 as const,
      search: debouncedQuery,
      activeStatus: "true" as CatalogItemsActiveStatusQuery,
      skip: 0,
      offset: 1,
      enterprise: getCatalogEnterpriseParam(),
    }),
    [debouncedQuery]
  );

  const servicesQuery = useQuery({
    queryKey: catalogKeys.servicesList(params, companyId, shopId),
    queryFn: () => getCatalogServices(params, companyId, shopId),
    enabled: searchEnabled,
  });

  return {
    query: debouncedQuery,
    rows: servicesQuery.data?.records ?? [],
    isLoading: servicesQuery.isFetching,
    isError: servicesQuery.isError,
    errorMessage:
      servicesQuery.isError && servicesQuery.error instanceof Error
        ? servicesQuery.error.message
        : servicesQuery.isError
          ? "Search failed"
          : null,
  };
}
