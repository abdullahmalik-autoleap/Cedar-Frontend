"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { CatalogItem } from "@/features/catalog/lib/catalog-api-types";

import {
  catalogDisplayTitle,
  formatCatalogBoolean,
  formatCatalogCurrency,
  formatCatalogDiscountAmountCell,
} from "@/features/catalog/lib/formatters";
import type { CatalogItemTabId } from "@/features/catalog/types";

import { useCatalogLanguages } from "@/features/catalog/lib/catalog-language-provider";

import { CatalogSortableTh } from "./catalog-sortable-th";
import { CatalogTableEmptyHintRow } from "./catalog-table-empty-hint-row";

/** Must match thead column count per tab (for empty-state row colspan). */
function itemsTableColumnCount(tab: CatalogItemTabId): number {
  switch (tab) {
    case "labor":
      return 8;
    case "parts":
      return 10;
    case "tires":
      return 11;
    case "tireStorage":
      return 7;
    case "hazmatFees":
      return 9;
    case "bundles":
      return 5;
    case "discounts":
      return 5;
    default:
      return 5;
  }
}

interface ItemsTableProps {
  tab: CatalogItemTabId;
  records: CatalogItem[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  onLaborClick?: (itemId: string) => void;
  onPartClick?: (itemId: string) => void;
  onTireClick?: (itemId: string) => void;
  onTireStorageClick?: (itemId: string) => void;
  onBundleClick?: (itemId: string) => void;
  onDiscountClick?: (itemId: string) => void;
  onFeeClick?: (itemId: string) => void;
  highlightedPartId?: string | null;
  highlightedTireId?: string | null;
  highlightedTireStorageId?: string | null;
  highlightedBundleId?: string | null;
  loading: boolean;
  emptyHint?: string | null;
}

function salesCodeLabel(item: CatalogItem): string {
  const sc = item.salesCode;
  if (!sc) return "—";
  const parts = [sc.shortName, sc.title].filter((x) => x && String(x).trim());
  return parts.length > 0 ? parts.join(" · ") : "—";
}

function partBrand(item: CatalogItem): string {
  if (item.brand != null && String(item.brand).trim()) return String(item.brand);
  return "—";
}

function tireSize(item: CatalogItem): string {
  const c = item.code?.trim();
  if (c) return c;
  return "—";
}

const DISCOUNT_ON_ROW_KEYS = new Set(["order", "service", "labor", "part", "tire"]);

function discountAppliedOnCell(raw: string | null | undefined, translate: (key: string) => string): string {
  const v = raw?.trim();
  if (!v) return "—";
  if (DISCOUNT_ON_ROW_KEYS.has(v)) {
    return translate(`discountOnRow_${v}`);
  }
  return v;
}

function discountTypeCell(raw: string | null | undefined, translate: (key: string) => string): string {
  const v = raw?.trim();
  if (!v) return "—";
  if (v === "percentage") return translate("discountTypeRow_percentage");
  if (v === "value") return translate("discountTypeRow_value");
  return v;
}

function discountTagPills(item: CatalogItem): string[] {
  const tags = item.tags;
  if (!Array.isArray(tags) || tags.length === 0) return [];
  return tags
    .map((x) => x?.name?.trim())
    .filter((n): n is string => Boolean(n && n.length > 0));
}

function laborRateDisplay(item: CatalogItem, locale: string): string {
  if (item.billRate != null && !Number.isNaN(item.billRate)) {
    return formatCatalogCurrency(item.billRate, locale);
  }
  return "—";
}

function bundleLineItemCount(item: CatalogItem): string {
  if (item.itemCount != null) return String(item.itemCount);
  if (item.count != null) return String(item.count);
  return "—";
}

function hasMissingFrenchTranslation(item: CatalogItem): boolean {
  return Boolean(item.title?.trim()) && !item.titleFR?.trim();
}

function hasMissingSpanishTranslation(item: CatalogItem): boolean {
  return Boolean(item.title?.trim()) && !item.titleES?.trim();
}

const missingBadgeClass =
  "inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";

interface LocalizedTitleCellProps {
  item: CatalogItem;
  locale: string;
  missingFrenchLabel: string;
  missingSpanishLabel: string;
  showFr: boolean;
  showEs: boolean;
}

function LocalizedTitleCell({ item, locale, missingFrenchLabel, missingSpanishLabel, showFr, showEs }: LocalizedTitleCellProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span>{catalogDisplayTitle(item.title ?? null, item.titleFR ?? null, locale, item.titleES ?? null)}</span>
      {showFr && hasMissingFrenchTranslation(item) ? (
        <span className={missingBadgeClass}>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
          {missingFrenchLabel}
        </span>
      ) : null}
      {showEs && hasMissingSpanishTranslation(item) ? (
        <span className={missingBadgeClass}>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
          {missingSpanishLabel}
        </span>
      ) : null}
    </div>
  );
}

export const ItemsTable = ({
  tab,
  records,
  sortField,
  sortOrder,
  onSort,
  onLaborClick,
  onPartClick,
  onTireClick,
  onTireStorageClick,
  onBundleClick,
  onDiscountClick,
  onFeeClick,
  highlightedPartId = null,
  highlightedTireId = null,
  highlightedTireStorageId = null,
  highlightedBundleId = null,
  loading,
  emptyHint = null,
}: ItemsTableProps) => {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const { isActive: isLangActive } = useCatalogLanguages();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");
  const missingFrenchBadge = t("missingFrenchBadge");
  const missingSpanishBadge = t("missingSpanishBadge");
  const showFr = isLangActive("fr");
  const showEs = isLangActive("es");

  const showLabor = tab === "labor";
  const showParts = tab === "parts";
  const showTires = tab === "tires";
  const showTireStorage = tab === "tireStorage";
  const showHazmat = tab === "hazmatFees";
  const showBundle = tab === "bundles";
  const showDiscount = tab === "discounts";

  const discountTh =
    "border-b-2 border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:border-gray-700 dark:text-gray-100";
  const discountTd = "px-4 py-3 text-gray-800 dark:text-gray-200";
  const thMuted =
    "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

  return (
    <ScrollableTable loading={loading} embedded={showDiscount}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          {showHazmat ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colSalesCode")}
                field="code"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colDescription")}
              </th>
              <CatalogSortableTh
                label={t("colCostPerUnit")}
                field="cost"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPricePerUnit")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colDefaultQty")}
                field="count"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colTaxable")}</th>
              <th scope="col" className="border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-400">{t("colTags")}</th>
            </tr>
          ) : showTireStorage ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colLineItemDescription")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colSalesCode")}
                field="code"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPricingType")}
                field="pricingType"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colCost")}
                field="cost"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPrice")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colTaxable")}
              </th>
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
            </tr>
          ) : showTires ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colBrand")}
                field="brand"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colModel")}
                field="model"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colSeasonality")}
              </th>
              <CatalogSortableTh
                label={t("colSize")}
                field="code"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colTirePartNumber")}
              </th>
              <CatalogSortableTh
                label={t("colCost")}
                field="cost"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPrice")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colTags")}
              </th>
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colDateCreated")}
                field="_id"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
            </tr>
          ) : showLabor ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colSalesCode")}
                field="code"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colRate")}
                field="billRate"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPrice")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colCost")}
                field="cost"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colTaxable")}
              </th>
              <th scope="col" className={thMuted}>
                {t("colTags")}
              </th>
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
            </tr>
          ) : showParts ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPartNumber")}
                field="code"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colSupplier")}
              </th>
              <th scope="col" className={thMuted}>
                {t("colCategory")}
              </th>
              <CatalogSortableTh
                label={t("colCost")}
                field="cost"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colPrice")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colTaxable")}
              </th>
              <th scope="col" className={thMuted}>
                {t("colTags")}
              </th>
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colDateCreated")}
                field="_id"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
            </tr>
          ) : showBundle ? (
            <tr className="bg-slate-50 dark:bg-gray-800/80">
              <CatalogSortableTh
                label={t("colName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colFlatRate")}
                field="price"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                label={t("colNoOfItems")}
                field="itemCount"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={thMuted}>
                {t("colDescription")}
              </th>
              <CatalogSortableTh
                label={t("colStatus")}
                field="status"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
            </tr>
          ) : showDiscount ? (
            <tr className="bg-white dark:bg-gray-900">
              <CatalogSortableTh
                className={discountTh}
                label={t("colDiscountName")}
                field="title"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <CatalogSortableTh
                className={discountTh}
                label={t("colAppliedOn")}
                field="discountOn"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={onSort}
                sortAscLabel={sortAsc}
                sortDescLabel={sortDesc}
              />
              <th scope="col" className={discountTh}>
                {t("colDiscountType")}
              </th>
              <th scope="col" className={discountTh}>
                {t("colDiscountValue")}
              </th>
              <th scope="col" className={discountTh}>
                {t("colTags")}
              </th>
            </tr>
          ) : null}
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {!loading && records.length === 0 && emptyHint ? (
            <CatalogTableEmptyHintRow colSpan={itemsTableColumnCount(tab)} message={emptyHint} />
          ) : showHazmat ? (
            records.map((item) => (
              <tr
                key={item._id}
                className={`hover:bg-slate-50 dark:hover:bg-gray-800/40 ${onFeeClick ? "cursor-pointer" : ""}`}
                onClick={() => onFeeClick?.(item._id)}
              >
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {salesCodeLabel(item)}
                </td>
                <td className="max-w-xs px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.description?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {item.feeValueType === "percent"
                    ? `${(item.cost ?? 0).toFixed(2)} %`
                    : formatCatalogCurrency(item.cost, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {item.feeValueType === "percent"
                    ? `${(item.price ?? 0).toFixed(2)} %`
                    : formatCatalogCurrency(item.price, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {(item.count ?? 0).toFixed(2)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.status ? t("statusActive") : t("statusInactive")}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {formatCatalogBoolean(item.isTaxable, t("yes"), t("no"))}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-wrap gap-1.5">
                    {discountTagPills(item).map((name, idx) => (
                      <span
                        key={`${item._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {discountTagPills(item).length === 0 && (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))
          ) : showTireStorage ? (
            records.map((item) => {
              const isHighlighted = highlightedTireStorageId === item._id;
              return (
                <tr
                  key={item._id}
                  className={[
                    "transition-colors",
                    onTireStorageClick ? "cursor-pointer" : "",
                    isHighlighted
                      ? "bg-teal-50 hover:bg-teal-100 dark:bg-teal-500/10 dark:hover:bg-teal-500/15"
                      : "hover:bg-slate-50 dark:hover:bg-[#1A2234]/60",
                  ].join(" ")}
                  onClick={() => onTireStorageClick?.(item._id)}
                >
                  <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-100">
                    <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {salesCodeLabel(item)}
                  </td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{item.pricingType ?? "—"}</td>
                  <td className="px-2 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                    {formatCatalogCurrency(item.cost, locale)}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                    {formatCatalogCurrency(item.price, locale)}
                  </td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                    {formatCatalogBoolean(item.isTaxable, t("yes"), t("no"))}
                  </td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                    {item.status === true ? t("statusActive") : t("statusInactive")}
                  </td>
                </tr>
              );
            })
          ) : showTires ? (
            records.map((item) => {
              const isNewlyCreatedTire = highlightedTireId === item._id;
              return (
                <tr
                  key={item._id}
                  className={[
                    "cursor-pointer transition-colors",
                    isNewlyCreatedTire
                      ? "bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-gray-800/40",
                  ].join(" ")}
                  onClick={() => onTireClick?.(item._id)}
                >
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">{partBrand(item)}</td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.model?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.seasonality?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {tireSize(item)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {item.partsTechDetails?.partNumber?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.cost, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.price, locale)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-wrap gap-1.5">
                    {discountTagPills(item).map((name, idx) => (
                      <span
                        key={`${item._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {discountTagPills(item).length === 0 ? (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.status === true ? t("statusActive") : t("statusInactive")}
                </td>
                <td className="whitespace-nowrap px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" }) : "—"}
                </td>
              </tr>
              );
            })
          ) : showLabor ? (
            records.map((item) => (
              <tr
                key={item._id}
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/40"
                onClick={() => onLaborClick?.(item._id)}
              >
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {salesCodeLabel(item)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {laborRateDisplay(item, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.price, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.cost, locale)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {formatCatalogBoolean(item.isTaxable, t("yes"), t("no"))}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-wrap gap-1.5">
                    {discountTagPills(item).map((name, idx) => (
                      <span
                        key={`${item._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {discountTagPills(item).length === 0 ? (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.status === true ? t("statusActive") : t("statusInactive")}
                </td>
              </tr>
            ))
          ) : showParts ? (
            records.map((item) => {
              const isNewlyCreatedPart = highlightedPartId === item._id;
              return (
              <tr
                key={item._id}
                className={[
                  "cursor-pointer transition-colors",
                  isNewlyCreatedPart
                    ? "bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/40"
                    : "hover:bg-slate-50 dark:hover:bg-gray-800/40",
                ].join(" ")}
                onClick={() => onPartClick?.(item._id)}
              >
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {item.code?.trim() || item.partsTechDetails?.partNumber?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.supplier?.name?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.category?.name?.trim() || item.category?.categoryName?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.cost, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(item.price, locale)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {formatCatalogBoolean(item.isTaxable, t("yes"), t("no"))}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-wrap gap-1.5">
                    {discountTagPills(item).map((name, idx) => (
                      <span
                        key={`${item._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {discountTagPills(item).length === 0 ? (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {item.status === true ? t("statusActive") : t("statusInactive")}
                </td>
                <td className="whitespace-nowrap px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString(locale, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "—"}
                </td>
              </tr>
            );
            })
          ) : showBundle ? (
            records.map((item) => {
              const isHighlighted = highlightedBundleId === item._id;
              return (
                <tr
                  key={item._id}
                  className={[
                    "transition-colors",
                    onBundleClick ? "cursor-pointer" : "",
                    isHighlighted
                      ? "bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-gray-800/40",
                  ].join(" ")}
                  onClick={() => onBundleClick?.(item._id)}
                >
                  <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                    <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                    {formatCatalogCurrency(item.price, locale)}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                    {bundleLineItemCount(item)}
                  </td>
                  <td className="max-w-xs px-2 py-2 text-gray-700 dark:text-gray-300">
                    {item.description?.trim() || "—"}
                  </td>
                  <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                    {item.status === true ? t("statusActive") : t("statusInactive")}
                  </td>
                </tr>
              );
            })
          ) : showDiscount ? (
            records.map((item) => (
              <tr
                key={item._id}
                className="cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/40"
                onClick={() => onDiscountClick?.(item._id)}
              >
                <td className={`${discountTd} font-medium text-gray-900 dark:text-gray-100`}>
                  <LocalizedTitleCell item={item} locale={locale} missingFrenchLabel={missingFrenchBadge} missingSpanishLabel={missingSpanishBadge} showFr={showFr} showEs={showEs} />
                </td>
                <td className={discountTd}>{discountAppliedOnCell(item.discountOn, (key) => t(key))}</td>
                <td className={discountTd}>{discountTypeCell(item.discountType, (key) => t(key))}</td>
                <td className={`${discountTd} font-mono text-sm tabular-nums`}>
                  {formatCatalogDiscountAmountCell(
                    item.discountType,
                    item.discountValue ?? null,
                    locale
                  )}
                </td>
                <td className={discountTd}>
                  <div className="flex flex-wrap gap-1.5">
                    {discountTagPills(item).map((name, idx) => (
                      <span
                        key={`${item._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {discountTagPills(item).length === 0 ? (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))
          ) : null}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
