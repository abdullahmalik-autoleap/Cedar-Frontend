import { format, parseISO } from "date-fns";

import type { Customer } from "../types";
import { formatCurrency } from "@/shared/lib/format-currency";

/** Query params for last invoice range often use legacy MM-dd-yyyy (see appointments client). */
export function lastInvoiceDateToApiParam(isoDay: string): string {
  if (!isoDay.trim()) return "";
  try {
    const d = parseISO(isoDay.includes("T") ? isoDay : `${isoDay}T12:00:00`);
    return format(d, "MM-dd-yyyy");
  } catch {
    return isoDay;
  }
}

export function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function recentInvoiceAmount(inv: Customer["recentInvoice"]): number | undefined {
  if (!inv || typeof inv !== "object" || Array.isArray(inv)) return undefined;
  const rec = inv as Record<string, unknown>;
  const amt = rec.invoiceAmount;
  return typeof amt === "number" ? amt : undefined;
}

export function recentInvoiceDate(inv: Customer["recentInvoice"]): string | undefined {
  if (!inv || typeof inv !== "object" || Array.isArray(inv)) return undefined;
  const rec = inv as Record<string, unknown>;
  const d = rec.invoiceDate;
  return typeof d === "string" ? d : undefined;
}

export function formatMoney(value: number | undefined, locale: string): string {
  return formatCurrency(value, locale);
}

export function formatMoneyExport(value: number | undefined, locale: string): string {
  return formatCurrency(value ?? 0, locale);
}

export function formatShortDateExport(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    const d = parseISO(iso);
    return format(d, "MMM d, yyyy");
  } catch {
    return iso;
  }
}

export function parseListNumber(raw: string | null): number | undefined {
  if (raw == null || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}
