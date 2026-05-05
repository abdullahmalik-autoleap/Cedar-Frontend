"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import { getCatalogItems, getCatalogServices } from "../lib/mock-api";
import { catalogKeys } from "../lib/mock-query-keys";
import type { CatalogItemApiType, CatalogItemsActiveStatusQuery } from "../lib/mock-types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import { getCatalogEnterpriseParam } from "@/features/catalog/lib/catalog-constants";

import type { CommandBarMode } from "../lib/command-bar-types";
import type { ConcernCatalogSuggestion } from "../lib/concern-catalog-suggestion-types";

const SEARCH_LIMIT = 8;

interface UseCatalogSearchArgs {
  mode: CommandBarMode;
  query: string;
  companyId: string | null;
  shopId: string | null;
  enabled: boolean;
}

interface UseCatalogSearchResult {
  results: ConcernCatalogSuggestion[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  refetch: () => Promise<unknown>;
}

const OTHER_ITEM_TYPES: CatalogItemApiType[] = [
  "hazmatFee",
  "bundle",
  "discount",
  "tireStorageTemplate",
];

function toSubtitleFromMoney(value: number | undefined): string | undefined {
  if (typeof value !== "number") return undefined;
  return `$${value.toFixed(2)}`;
}

function toTitle(value: string | null | undefined, fallback: string): string {
  const next = value?.trim();
  return next && next.length > 0 ? next : fallback;
}

export function useCatalogSearch({
  mode,
  query,
  companyId,
  shopId,
  enabled,
}: UseCatalogSearchArgs): UseCatalogSearchResult {
  const locale = useLocale();
  const searchTerm = query.trim();
  const searchEnabled = enabled && shopId != null && searchTerm.length >= 2;

  const servicesParams = useMemo(
    () => ({
      limit: SEARCH_LIMIT,
      page: 1,
      sort: "title",
      order: 1 as const,
      sortField: "title",
      sortOrder: 1 as const,
      search: searchTerm,
      activeStatus: "true" as CatalogItemsActiveStatusQuery,
      skip: 0,
      offset: 1,
      enterprise: getCatalogEnterpriseParam(),
    }),
    [searchTerm]
  );

  const servicesQuery = useQuery({
    queryKey: catalogKeys.servicesList(servicesParams, companyId, shopId),
    queryFn: () => getCatalogServices(servicesParams, companyId, shopId),
    enabled: searchEnabled && mode === "services",
  });

  const itemTypeForMode: CatalogItemApiType | null = useMemo(() => {
    if (mode === "parts") return "part";
    if (mode === "labor") return "labor";
    if (mode === "tire") return "tire";
    return null;
  }, [mode]);

  const itemParams = useMemo(
    () =>
      itemTypeForMode
        ? {
            type: itemTypeForMode,
            limit: SEARCH_LIMIT,
            page: 1,
            sort: "title",
            order: 1 as const,
            search: searchTerm,
            activeStatus: "true" as CatalogItemsActiveStatusQuery,
            stocked: "all",
          }
        : null,
    [itemTypeForMode, searchTerm]
  );

  const itemQuery = useQuery({
    queryKey: itemParams ? catalogKeys.itemsList(itemParams, companyId, shopId) : ["catalog", "items", "disabled"],
    queryFn: () => {
      if (!itemParams) return Promise.resolve({ records: [], totalCount: 0, motorVehicleId: undefined });
      return getCatalogItems(itemParams, companyId, shopId);
    },
    enabled: searchEnabled && itemParams != null,
  });

  const otherItemsQuery = useQuery({
    queryKey: ["catalog", "items", "other", searchTerm, companyId, shopId, SEARCH_LIMIT],
    queryFn: async () => {
      const responses = await Promise.all(
        OTHER_ITEM_TYPES.map((type) =>
          getCatalogItems(
            {
              type,
              limit: SEARCH_LIMIT,
              page: 1,
              sort: "title",
              order: 1 as const,
              search: searchTerm,
              activeStatus: "true" as CatalogItemsActiveStatusQuery,
              stocked: "all",
            },
            companyId,
            shopId
          )
        )
      );
      return responses.flatMap((res) => res.records ?? []);
    },
    enabled: searchEnabled && mode === "other",
  });

  const activeResults = useMemo<ConcernCatalogSuggestion[]>(() => {
    if (mode === "services") {
      return (servicesQuery.data?.records ?? []).map((row) => ({
        ref: `service:${row._id}`,
        kind: "service",
        catalogId: row._id,
        title: toTitle(getLocalizedText(row.title, row.titleFR, locale), row._id),
        titleFr: row.titleFR ?? undefined,
        subtitle: toSubtitleFromMoney(row.serviceTotal?.total),
        reason: "Catalog match",
        confidence: 0.5,
        serviceTotal: row.serviceTotal,
        isChecked: true,
      }));
    }

    if (mode === "parts" || mode === "labor" || mode === "tire") {
      return (itemQuery.data?.records ?? []).map((row) => ({
        ref: `${row.type}:${row._id}` as ConcernCatalogSuggestion["ref"],
        kind: mode === "parts" ? "part" : mode === "labor" ? "labor" : "tire",
        catalogId: row._id,
        title: toTitle(getLocalizedText(row.title ?? row.code, row.titleFR, locale), row._id),
        subtitle: toSubtitleFromMoney(row.price),
        reason: "Catalog match",
        confidence: 0.5,
      }));
    }

    if (mode === "other") {
      return (otherItemsQuery.data ?? []).map((row) => ({
        ref: `${row.type}:${row._id}` as ConcernCatalogSuggestion["ref"],
        kind: "other",
        catalogId: row._id,
        title: toTitle(getLocalizedText(row.title ?? row.code, row.titleFR, locale), row._id),
        subtitle: toSubtitleFromMoney(row.price),
        reason: "Catalog match",
        confidence: 0.5,
      }));
    }

    return [];
  }, [itemQuery.data?.records, locale, mode, otherItemsQuery.data, servicesQuery.data?.records]);

  const activeQuery =
    mode === "services"
      ? servicesQuery
      : mode === "other"
        ? otherItemsQuery
        : mode === "parts" || mode === "labor" || mode === "tire"
          ? itemQuery
          : null;

  return {
    results: activeResults,
    isLoading: activeQuery?.isFetching ?? false,
    isError: activeQuery?.isError ?? false,
    errorMessage:
      activeQuery?.isError && activeQuery.error instanceof Error
        ? activeQuery.error.message
        : activeQuery?.isError
          ? "Search failed"
          : null,
    refetch: () => activeQuery?.refetch() ?? Promise.resolve(null),
  };
}
