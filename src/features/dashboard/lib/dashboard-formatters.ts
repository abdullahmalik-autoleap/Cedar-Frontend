import { formatCurrency } from "@/shared/lib/format-currency";

// ── Inline type (previously from the API layer) ─────────────────

export interface DashboardKeyIndicator {
  value: number;
  valueUnit: "c" | "p" | "n" | string;
  averageValue?: number | null;
  [key: string]: unknown;
}

// ── Formatters ───────────────────────────────────────────────────

export function formatDashboardCurrency(amount: number, locale: string): string {
  return formatCurrency(amount, locale) ?? "—";
}

export function formatKpiPrimaryValue(kpi: DashboardKeyIndicator, locale: string): string {
  const u = kpi.valueUnit;
  if (u === "c") {
    return formatDashboardCurrency(kpi.value, locale);
  }
  if (u === "p") {
    return `${Math.round(kpi.value)}%`;
  }
  if (u === "n") {
    if (Number.isInteger(kpi.value)) return String(kpi.value);
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(kpi.value);
  }
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(kpi.value);
}

export function formatKpiAverageLabel(kpi: DashboardKeyIndicator, locale: string): string {
  const avg = kpi.averageValue;
  if (avg == null || Number.isNaN(avg)) return "";
  const u = kpi.valueUnit;
  if (u === "c") {
    return formatDashboardCurrency(avg, locale);
  }
  if (u === "p") {
    return `${Math.round(avg)}%`;
  }
  if (u === "n") {
    if (Number.isInteger(avg)) return String(avg);
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(avg);
  }
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(avg);
}

export function formatPercentDelta(value: number | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return "0%";
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}%`;
}
