import type { CatalogItem } from "./mock-types";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import type { ConcernCatalogSuggestion } from "./concern-catalog-suggestion-types";

interface MapCatalogItemToConcernSuggestionOptions {
  locale: string;
  reason?: string;
}

function normalizeDiscountSuggestionFromRow(row: CatalogItem): {
  discountType: "percentage" | "value";
  discountValue: number;
} {
  const discountType = row.discountType === "value" ? "value" : "percentage";
  const discountValue =
    typeof row.discountValue === "number" && Number.isFinite(row.discountValue) ? row.discountValue : 0;

  return { discountType, discountValue };
}

function subtitleDiscountItem(row: CatalogItem): string | undefined {
  const { discountType, discountValue } = normalizeDiscountSuggestionFromRow(row);
  if (!(discountValue > 0)) return undefined;
  if (discountType === "value") {
    return `-$${discountValue.toFixed(2)}`;
  }
  return `${discountValue}%`;
}

function subtitleForItem(row: CatalogItem, kind: ConcernCatalogSuggestion["kind"]): string | undefined {
  if (kind === "discount") {
    return subtitleDiscountItem(row);
  }
  if (typeof row.price === "number") return `$${row.price.toFixed(2)}`;
  if (typeof row.billableHours === "number") return `${row.billableHours}h`;
  return undefined;
}

export function mapCatalogItemToConcernSuggestion(
  row: CatalogItem,
  kind: "part" | "tire" | "labor" | "discount" | "bundle" | "other",
  options: MapCatalogItemToConcernSuggestionOptions
): ConcernCatalogSuggestion {
  const id = row._id?.trim() ?? "";
  const localizedTitle = getLocalizedText(row.title ?? "", row.titleFR ?? "", options.locale);
  const title = localizedTitle.trim() || id;

  const discountFields =
    kind === "discount" ? normalizeDiscountSuggestionFromRow(row) : undefined;

  return {
    ref: `${kind}:${id}`,
    kind,
    catalogId: id,
    title,
    titleFr: row.titleFR ?? undefined,
    subtitle: subtitleForItem(row, kind),
    reason: options.reason ?? "Linked to concern",
    confidence: 1,
    ...(discountFields
      ? { discountType: discountFields.discountType, discountValue: discountFields.discountValue }
      : {}),
  };
}
