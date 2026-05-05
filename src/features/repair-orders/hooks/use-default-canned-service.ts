"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getCatalogServiceById } from "../lib/mock-api";
import { getLocalizedText } from "@/shared/lib/get-localized-text";
import { catalogKeys } from "../lib/mock-query-keys";

import type { ConcernCatalogSuggestion } from "../lib/concern-catalog-suggestion-types";
import type { CatalogServiceLineItem } from "../lib/mock-types";

interface UseDefaultCannedServiceOptions {
  serviceId: string | null;
  companyId: string | null;
  shopId: string | null;
  locale?: string;
}

/**
 * Fetches the shop's default canned service (from roSettings.defaultCannedServices)
 * and returns it as a ready-to-drop ConcernCatalogSuggestion.
 */
export function useDefaultCannedService({
  serviceId,
  companyId,
  shopId,
  locale = "en",
}: UseDefaultCannedServiceOptions) {
  const query = useQuery({
    queryKey: catalogKeys.serviceDetail(serviceId, companyId, shopId),
    queryFn: () => getCatalogServiceById(serviceId!, companyId, shopId),
    enabled: serviceId != null && companyId != null,
    staleTime: 10 * 60 * 1000,
  });

  const suggestion = useMemo((): ConcernCatalogSuggestion | null => {
    const svc = query.data;
    if (!svc?._id) return null;

    const localizedTitle = getLocalizedText(svc.title, svc.titleFR, locale);
    const title = localizedTitle.trim() || svc._id;

    return {
      ref: `service:${svc._id}`,
      kind: "service",
      catalogId: svc._id,
      title,
      titleFr: svc.titleFR ?? undefined,
      subtitle:
        typeof svc.serviceTotal?.total === "number"
          ? `$${svc.serviceTotal.total.toFixed(2)}`
          : undefined,
      reason: "Default service",
      confidence: 1,
      serviceTotal: svc.serviceTotal,
      isChecked: true,
      serviceLineItems: Array.isArray(svc.items)
        ? (svc.items as CatalogServiceLineItem[])
        : undefined,
    };
  }, [query.data, locale]);

  return { suggestion, isLoading: query.isLoading };
}
