"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { CodeMasterListRecord } from "@/features/catalog/lib/catalog-api-types";

import { CatalogSortableTh } from "./catalog-sortable-th";
import { CatalogTableEmptyHintRow } from "./catalog-table-empty-hint-row";

const SALES_CODES_COL_COUNT = 7;

const thMuted =
  "border-b border-slate-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-[#243044] dark:text-slate-400";

interface SalesCodesTableProps {
  records: CodeMasterListRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  emptyHint?: string | null;
  onRowClick?: (row: CodeMasterListRecord) => void;
}

function rowSalesCodeName(r: CodeMasterListRecord): string {
  const a = r.title?.trim();
  if (a) return a;
  const b = r.name?.trim();
  if (b) return b;
  return "—";
}

function formatCodeMasterTimestamp(iso: string | undefined, locale: string): string {
  if (!iso?.trim()) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export const SalesCodesTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  emptyHint = null,
  onRowClick,
}: SalesCodesTableProps) => {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

  return (
    <ScrollableTable loading={loading}>
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10">
          <tr className="bg-slate-50 dark:bg-[#1A2234]/80">
            <CatalogSortableTh
              label={t("colSalesCodeName")}
              field="title"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <CatalogSortableTh
              label={t("colSalesCode")}
              field="shortName"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={thMuted}>
              {t("colSalesGroupName")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colSalesGroupCode")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colItemTypes")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colCreatedOn")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colUpdatedOn")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-[#1A2234]">
          {!loading && records.length === 0 && emptyHint ? (
            <CatalogTableEmptyHintRow colSpan={SALES_CODES_COL_COUNT} message={emptyHint} />
          ) : (
            records.map((row) => (
              <tr
                key={row._id}
                onClick={() => onRowClick?.(row)}
                className={`hover:bg-slate-50 dark:hover:bg-[#1A2234]/40 ${onRowClick ? "cursor-pointer" : ""}`}
              >
                <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-100">
                  {rowSalesCodeName(row)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                  {row.shortName?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                  {row.salesGroup?.name?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {row.salesGroup?.code?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                  {row.itemTypes?.trim() || "—"}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {formatCodeMasterTimestamp(row.createdAt, locale)}
                </td>
                <td className="px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {formatCodeMasterTimestamp(row.updatedAt, locale)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
