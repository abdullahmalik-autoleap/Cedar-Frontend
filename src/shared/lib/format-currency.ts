import { getCurrencyCode } from "@/i18n/config";

/**
 * Format a numeric amount as a locale-aware currency string.
 * Currency is resolved from the app's locale → currency map.
 */
export function formatCurrency(
  amount: number | null | undefined,
  locale: string,
  opts?: { maximumFractionDigits?: number },
): string {
  if (amount == null || Number.isNaN(amount)) return "—";
  const currency = getCurrencyCode(locale);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: opts?.maximumFractionDigits ?? 2,
  }).format(amount);
}
