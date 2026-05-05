"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { CatalogServiceRow } from "@/features/catalog/lib/catalog-api-types";

import { catalogDisplayTitle, formatCatalogCurrency } from "@/features/catalog/lib/formatters";

import { CatalogSortableTh } from "./catalog-sortable-th";
import { CatalogTableEmptyHintRow } from "./catalog-table-empty-hint-row";

const SERVICES_COL_COUNT = 11;

const thMuted =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

interface ServicesTableProps {
  records: CatalogServiceRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  onServiceClick?: (serviceId: string) => void;
  loading: boolean;
  emptyHint?: string | null;
}

function serviceTagNames(row: CatalogServiceRow): string[] {
  const tags = row.tags;
  if (!Array.isArray(tags) || tags.length === 0) return [];
  return tags
    .map((x) => x?.name?.trim())
    .filter((n): n is string => Boolean(n && n.length > 0));
}

function hasMissingFrenchTranslation(row: CatalogServiceRow): boolean {
  return Boolean(row.title?.trim()) && !row.titleFR?.trim();
}

export const ServicesTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  onServiceClick,
  loading,
  emptyHint = null,
}: ServicesTableProps) => {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");
  const missingFrenchBadge = t("missingFrenchBadge");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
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
            <th scope="col" className={thMuted}>
              {t("colTags")}
            </th>
            <CatalogSortableTh
              label={t("colServiceItems")}
              field="itemCount"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={thMuted}>
              {t("colPrice")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colCost")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colRetailParts")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colRetailLabor")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colRetailTire")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colRetailOther")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colRetailFees")}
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
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {!loading && records.length === 0 && emptyHint ? (
            <CatalogTableEmptyHintRow colSpan={SERVICES_COL_COUNT} message={emptyHint} />
          ) : (
            records.map((row) => (
              <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <div className="flex items-center gap-2">
                    {onServiceClick ? (
                      <button
                        type="button"
                        className="text-left text-teal-700 hover:text-teal-800 hover:underline dark:text-teal-400 dark:hover:text-teal-300"
                        onClick={() => onServiceClick(row._id)}
                      >
                        {catalogDisplayTitle(row.title ?? null, row.titleFR ?? null, locale)}
                      </button>
                    ) : (
                      <span>{catalogDisplayTitle(row.title ?? null, row.titleFR ?? null, locale)}</span>
                    )}
                    {hasMissingFrenchTranslation(row) ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
                        {missingFrenchBadge}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  <div className="flex flex-wrap gap-1.5">
                    {serviceTagNames(row).map((name, idx) => (
                      <span
                        key={`${row._id}-tag-${idx}`}
                        className="inline-block max-w-[9rem] truncate rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        title={name}
                      >
                        {name}
                      </span>
                    ))}
                    {serviceTagNames(row).length === 0 ? (
                      <span className="text-sm text-gray-400 dark:text-gray-500">—</span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {row.itemCount != null ? String(row.itemCount) : "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.total, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.cost, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.part, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.labor, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.tire, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.other, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-gray-800 dark:text-gray-200">
                  {formatCatalogCurrency(row.serviceTotal?.hazmatFee, locale)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {row.status === true ? t("statusActive") : t("statusInactive")}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
