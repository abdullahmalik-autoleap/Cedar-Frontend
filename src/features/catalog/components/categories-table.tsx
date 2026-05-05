"use client";

import { useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";

import type { CodeMasterListRecord } from "@/features/catalog/lib/catalog-api-types";

import { CatalogSortableTh } from "./catalog-sortable-th";
import { CatalogTableEmptyHintRow } from "./catalog-table-empty-hint-row";

const CATEGORIES_COL_COUNT = 7;

const thMuted =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

interface CategoriesTableProps {
  records: CodeMasterListRecord[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  emptyHint?: string | null;
}

function rowTitle(r: CodeMasterListRecord): string {
  const a = r.title?.trim();
  if (a) return a;
  const b = r.name?.trim();
  if (b) return b;
  const c = r.shortName?.trim();
  return c || "—";
}

function categoryNameCell(r: CodeMasterListRecord): string {
  return r.shortName?.trim() || r.name?.trim() || rowTitle(r);
}

function categoryFullNameCell(r: CodeMasterListRecord): string {
  return r.fullName?.trim() || r.title?.trim() || "—";
}

export const CategoriesTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  emptyHint = null,
}: CategoriesTableProps) => {
  const t = useTranslations("catalog");
  const sortAsc = t("sortAsc");
  const sortDesc = t("sortDesc");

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
              {t("colSource")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colCategoryType")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colFullName")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colTopLevel")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colSubcategory")}
            </th>
            <th scope="col" className={thMuted}>
              {t("colSubsubcategory")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {!loading && records.length === 0 && emptyHint ? (
            <CatalogTableEmptyHintRow colSpan={CATEGORIES_COL_COUNT} message={emptyHint} />
          ) : (
            records.map((row) => (
              <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  {categoryNameCell(row)}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {row.source?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {row.type?.trim() || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">{categoryFullNameCell(row)}</td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {row.topLevel?.trim() || (typeof row.category === 'object' && row.category?.name?.trim()) || (typeof row.category === 'object' && row.category?.categoryName?.trim()) || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {(typeof row.category === 'object' && row.category?.subCategoryName?.trim()) || "—"}
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {(typeof row.category === 'object' && row.category?.subSubCategoryName?.trim()) || "—"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
