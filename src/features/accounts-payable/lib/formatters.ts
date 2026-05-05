import { formatCurrency } from "@/shared/lib/format-currency";

/**
 * Currency and numeric display for Accounts Payable.
 */
export function formatApCurrency(amount: number | null | undefined, locale: string): string {
  return formatCurrency(amount, locale);
}

/**
 * Normalize PO list API fields that may be a string, number, or nested object
 * (e.g. `supplier: { name }` from some online / BFF shapes).
 */
export function poCellText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value).trim();
  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    for (const key of ["name", "supplierName", "title"] as const) {
      const v = o[key];
      if (typeof v === "string" && v.trim() !== "") return v.trim();
    }
  }
  return "";
}

/** Coerce list API amounts that may be empty string. */
export function coercePoAmount(value: number | string | null | undefined): number | null {
  if (value === "" || value == null) return null;
  if (typeof value === "number") return Number.isNaN(value) ? null : value;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}
