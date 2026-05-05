"use client";

import { useMemo } from "react";
import { AlertTriangle, PackageX } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { formatCurrency } from "@/shared/lib/format-currency";

import type { InventoryStockRecord } from "@/features/inventory/types";

// ── Types ────────────────────────────────────────────

interface StockKpiStripProps {
  records: InventoryStockRecord[];
  totalCount: number;
}

// ── Component ────────────────────────────────────────

export const StockKpiStrip = ({ records, totalCount }: StockKpiStripProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();

  const { lowStock, outOfStock, totalValue } = useMemo(() => {
    let low = 0;
    let out = 0;
    let value = 0;
    for (const r of records) {
      if (r.countAvailable <= 0) out++;
      else if (r.restockLevel > 0 && r.countAvailable <= r.restockLevel) low++;
      value += r.countInHand * r.averageCost;
    }
    return { lowStock: low, outOfStock: out, totalValue: value };
  }, [records]);

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      <KpiCard label={t("kpiTotalItems")} value={String(totalCount)} />
      <KpiCard
        label={t("kpiLowStock")}
        value={String(lowStock)}
        icon={lowStock > 0 ? <AlertTriangle className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} /> : undefined}
        accent={lowStock > 0 ? "amber" : undefined}
      />
      <KpiCard
        label={t("kpiOutOfStock")}
        value={String(outOfStock)}
        icon={outOfStock > 0 ? <PackageX className="h-3.5 w-3.5 text-red-500" strokeWidth={1.5} /> : undefined}
        accent={outOfStock > 0 ? "red" : undefined}
      />
      <KpiCard
        label={t("kpiTotalValue")}
        value={formatCurrency(totalValue, locale)}
      />
    </div>
  );
};

// ── Internal ─────────────────────────────────────────

interface KpiCardProps {
  label: string;
  value: string;
  icon?: React.ReactNode;
  accent?: "amber" | "red";
}

const ACCENT_BORDER = {
  amber: "border-l-amber-500",
  red: "border-l-red-500",
} as const;

function KpiCard({ label, value, icon, accent }: KpiCardProps) {
  return (
    <div
      className={`rounded-lg border border-gray-200 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900 ${
        accent ? `border-l-2 ${ACCENT_BORDER[accent]}` : ""
      }`}
    >
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-0.5 flex items-center gap-1.5">
        {icon}
        <span className="font-mono text-lg font-semibold text-gray-900 dark:text-gray-100">
          {value}
        </span>
      </div>
    </div>
  );
}
