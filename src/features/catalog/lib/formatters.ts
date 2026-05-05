import { getCurrencyCode } from "@/i18n/config";
import { formatCurrency } from "@/shared/lib/format-currency";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

/** Format `coveredBrands` from warranty list rows for display. */
export function formatWarrantyCoveredBrandsLines(raw: unknown): string {
  if (!Array.isArray(raw) || raw.length === 0) return "—";
  const parts: string[] = [];
  for (const item of raw) {
    if (item == null) continue;
    if (typeof item === "string") {
      const s = item.trim();
      if (s) parts.push(s);
      continue;
    }
    if (typeof item === "object") {
      const o = item as Record<string, unknown>;
      const name = typeof o.name === "string" ? o.name.trim() : "";
      const line = typeof o.productLine === "string" ? o.productLine.trim() : "";
      const combined = [name, line].filter(Boolean).join(" · ");
      if (combined) parts.push(combined);
    }
  }
  return parts.length > 0 ? parts.join(", ") : "—";
}

/** Display title: prefer locale-matching title, then fallback chain. */
export function catalogDisplayTitle(
  title: string | null | undefined,
  titleFR: string | null | undefined,
  locale = "en",
  titleES?: string | null | undefined
): string {
  return getLocalizedText(title, titleFR, locale, titleES);
}

export function formatCatalogCurrency(amount: number | null | undefined, locale: string): string {
  return formatCurrency(amount, locale);
}

export function formatCatalogBoolean(
  value: boolean | undefined,
  yesLabel: string,
  noLabel: string
): string {
  if (value === true) return yesLabel;
  if (value === false) return noLabel;
  return "—";
}

export function formatCatalogDiscountType(
  discountOn: string | null | undefined,
  discountType: string | null | undefined,
  discountValue: number | null | undefined,
  formatValue: (n: number) => string
): string {
  if (discountValue != null && discountType) {
    if (discountType === "percentage") {
      return `${discountValue}%`;
    }
    return formatValue(discountValue);
  }
  const parts = [discountOn, discountType].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

/** Discount list: amount column only (legacy separates type vs value). */
export function formatCatalogDiscountAmountCell(
  discountType: string | null | undefined,
  discountValue: number | null | undefined,
  locale: string
): string {
  if (discountValue == null || Number.isNaN(discountValue)) return "—";
  if (discountType === "percentage") {
    return `${discountValue.toFixed(2)}%`;
  }
  const currency = getCurrencyCode(locale);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(discountValue);
}
