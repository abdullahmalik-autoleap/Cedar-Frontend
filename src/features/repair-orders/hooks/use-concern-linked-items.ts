"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import type { ConcernSuggestionGroups } from "@/features/repair-orders/lib/concern-catalog-suggestion-types";
import { repairOrderKeys } from "../lib/mock-query-keys";

interface UseConcernLinkedItemsArgs {
  concernId: string | null;
  enabled: boolean;
  companyId: string | null;
  shopId: string | null;
}

interface LinkedItemsApiResponse {
  groups: ConcernSuggestionGroups;
}

interface ConcernLinkedItemsQueryArgs {
  concernId: string | null;
  locale: string;
  companyId: string | null;
  shopId: string | null;
}

export const LINKED_ITEMS_STALE_TIME_MS = 5 * 60_000;
export const LINKED_ITEMS_GC_TIME_MS = 15 * 60_000;

export async function listConcernLinkedItems(
  concernId: string,
  locale: string,
  companyId: string | null,
  shopId: string | null,
): Promise<ConcernSuggestionGroups> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (companyId) {
    headers["x-company-id"] = companyId;
  }
  if (shopId) {
    headers["x-shop-id"] = shopId;
  }

  const response = await fetch(
    `/api/concerns/${encodeURIComponent(concernId)}/linked-items?locale=${encodeURIComponent(locale)}`,
    {
      method: "GET",
      headers,
    },
  );

  if (!response.ok) {
    const bodyText = await response.text().catch(() => "");
    const hint = bodyText.trim() ? ` — ${bodyText.slice(0, 480)}` : "";
    throw new Error(`API error: ${response.status}${hint}`);
  }

  const payload = (await response.json()) as LinkedItemsApiResponse;
  return payload.groups;
}

export function getConcernLinkedItemsQueryOptions({
  concernId,
  locale,
  companyId,
  shopId,
}: ConcernLinkedItemsQueryArgs) {
  return {
    queryKey: repairOrderKeys.concernLinkedItemsById(concernId, locale, companyId, shopId),
    queryFn: () => listConcernLinkedItems(concernId ?? "", locale, companyId, shopId),
    staleTime: LINKED_ITEMS_STALE_TIME_MS,
    gcTime: LINKED_ITEMS_GC_TIME_MS,
  };
}

export function useConcernLinkedItems({
  concernId,
  enabled,
  companyId,
  shopId,
}: UseConcernLinkedItemsArgs) {
  const locale = useLocale();

  return useQuery({
    ...getConcernLinkedItemsQueryOptions({
      concernId,
      locale,
      companyId,
      shopId,
    }),
    enabled:
      enabled &&
      concernId != null &&
      concernId.trim().length > 0 &&
      companyId != null &&
      shopId != null,
    placeholderData: (previousData) => previousData,
  });
}
