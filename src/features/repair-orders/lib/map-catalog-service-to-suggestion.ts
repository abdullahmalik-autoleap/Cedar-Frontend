import { getLocalizedText } from "@/shared/lib/get-localized-text";
import type { CatalogServiceLineItem, CatalogServiceRow } from "./mock-types";

import type { ConcernCatalogSuggestion } from "./concern-catalog-suggestion-types";

interface MapCatalogServiceToSuggestionOptions {
  locale?: string;
  reason?: string;
}

export function mapCatalogServiceToSuggestion(
  service: CatalogServiceRow,
  options?: MapCatalogServiceToSuggestionOptions,
): ConcernCatalogSuggestion {
  const localizedTitle = getLocalizedText(service.title, service.titleFR, options?.locale ?? "en");
  const title = localizedTitle.trim() || service._id;
  const serviceLineItems = Array.isArray(service.items)
    ? (service.items as CatalogServiceLineItem[])
    : undefined;

  return {
    ref: `service:${service._id}`,
    kind: "service",
    catalogId: service._id,
    title,
    titleFr: service.titleFR ?? undefined,
    subtitle:
      typeof service.serviceTotal?.total === "number"
        ? `$${service.serviceTotal.total.toFixed(2)}`
        : undefined,
    reason: options?.reason ?? "Catalog match",
    confidence: 1,
    serviceTotal: service.serviceTotal,
    isChecked: true,
    serviceLineItems,
  };
}
