"use client";

import { useLocale, useTranslations } from "next-intl";

import { formatCategory } from "@/shared/lib/format-category";
import { formatCurrency } from "@/shared/lib/format-currency";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import type { InventoryStockRecord } from "@/features/inventory/types";

// ── Types ────────────────────────────────────────────

interface StockTableProps {
  records: InventoryStockRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  hideTireSize?: boolean;
}

// ── Row health helpers ───────────────────────────────

type StockHealth = "outOfStock" | "lowStock" | "ok";

function getStockHealth(row: InventoryStockRecord): StockHealth {
  if (row.countAvailable <= 0) return "outOfStock";
  if (row.restockLevel > 0 && row.countAvailable <= row.restockLevel)
    return "lowStock";
  return "ok";
}

const ROW_HEALTH_CLASSES: Record<StockHealth, string> = {
  outOfStock:
    "border-l-2 border-l-red-500 bg-red-50/40 hover:bg-red-50/60 dark:bg-red-950/10 dark:hover:bg-red-950/20",
  lowStock:
    "border-l-2 border-l-amber-500 bg-amber-50/40 hover:bg-amber-50/60 dark:bg-amber-950/10 dark:hover:bg-amber-950/20",
  ok: "hover:bg-slate-50 dark:hover:bg-gray-800/40",
};

// ── Internal ─────────────────────────────────────────

function QtyCell({ value }: { value: number }) {
  const isNegative = value < 0;
  return (
    <td
      className={`whitespace-nowrap px-2 py-2 text-right font-mono text-xs ${
        isNegative
          ? "font-semibold text-red-600 dark:text-red-400"
          : "text-gray-800 dark:text-gray-200"
      }`}
    >
      {value}
    </td>
  );
}

function CurrencyCell({ value, locale }: { value: number | null | undefined; locale: string }) {
  return (
    <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-xs text-gray-800 dark:text-gray-200">
      {formatCurrency(value ?? 0, locale)}
    </td>
  );
}

const TH_RIGHT =
  "border-b border-gray-200 px-2 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

const TH_LEFT =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

// ── Component ────────────────────────────────────────

export const StockTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  hideTireSize,
}: StockTableProps) => {
  const t = useTranslations("inventory");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-gray-800/80">
            <th scope="col" className={TH_LEFT}>{t("colType")}</th>
            <SortableTh label={t("colItemName")} field="title" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <SortableTh label={t("colPartNumber")} field="code" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} />
            <th scope="col" className={TH_LEFT}>{t("colCategory")}</th>
            <th scope="col" className={TH_LEFT}>{t("colBrand")}</th>
            <th scope="col" className={TH_LEFT}>{t("colModel")}</th>
            {!hideTireSize && <th scope="col" className={TH_LEFT}>{t("colTireSize")}</th>}
            <th scope="col" className={TH_LEFT}>{t("colLocation")}</th>
            <SortableTh label={t("colQtyOnHand")} field="countInHand" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <SortableTh label={t("colQtyAvailable")} field="countAvailable" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <SortableTh label={t("colQtyOnEstimate")} field="countOnEstimate" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <SortableTh label={t("colQtyInTransit")} field="countTransit" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <SortableTh label={t("colQtyOrdered")} field="countOrdered" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <th scope="col" className={TH_RIGHT}>{t("colOtherLocations")}</th>
            <th scope="col" className={TH_RIGHT}>{t("colMinQty")}</th>
            <th scope="col" className={TH_RIGHT}>{t("colMaxQty")}</th>
            <SortableTh label={t("colAvgCost")} field="averageCost" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <SortableTh label={t("colPrice")} field="price" currentField={sortField} currentOrder={sortOrder} onSort={onSort} sortAscLabel={sortAsc} sortDescLabel={sortDesc} className={TH_RIGHT} />
            <th scope="col" className={TH_RIGHT}>{t("colStockOnHandValue")}</th>
            <th scope="col" className={TH_RIGHT}>{t("colStockOnEstimateValue")}</th>
            <th scope="col" className={TH_RIGHT}>{t("colStockAvailableValue")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {records.map((row) => {
            const health = getStockHealth(row);
            const stockOnHandValue = row.countInHand * row.averageCost;
            const stockOnEstimateValue = row.countOnEstimate * row.averageCost;
            const stockAvailableValue = row.countAvailable * row.averageCost;

            return (
              <tr key={row._id} className={ROW_HEALTH_CLASSES[health]}>
                <td className="whitespace-nowrap px-2 py-2 text-xs capitalize text-gray-700 dark:text-gray-300">{row.type || "—"}</td>
                <td className="min-w-[200px] px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  {row.title || "—"}
                </td>
                <td className="whitespace-nowrap px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{row.code || "—"}</td>
                <td className="whitespace-nowrap px-2 py-2 text-xs capitalize text-gray-700 dark:text-gray-300">{formatCategory(row.category)}</td>
                <td className="whitespace-nowrap px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.brand || "—"}</td>
                <td className="whitespace-nowrap px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.model || "—"}</td>
                {!hideTireSize && <td className="whitespace-nowrap px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.tireSize || "—"}</td>}
                <td className="whitespace-nowrap px-2 py-2 text-xs text-gray-700 dark:text-gray-300">{row.locationInfo?.name || row.location || "—"}</td>
                <QtyCell value={row.countInHand} />
                <QtyCell value={row.countAvailable} />
                <QtyCell value={row.countOnEstimate} />
                <QtyCell value={row.countTransit} />
                <QtyCell value={row.countOrdered} />
                <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-xs text-gray-700 dark:text-gray-300">{row.otherLocations ?? 0}</td>
                <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-xs text-gray-700 dark:text-gray-300">{row.minimumQty ?? "—"}</td>
                <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-xs text-gray-700 dark:text-gray-300">{row.maximumQty ?? "—"}</td>
                <CurrencyCell value={row.averageCost} locale={locale} />
                <CurrencyCell value={row.price} locale={locale} />
                <CurrencyCell value={stockOnHandValue} locale={locale} />
                <CurrencyCell value={stockOnEstimateValue} locale={locale} />
                <CurrencyCell value={stockAvailableValue} locale={locale} />
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
