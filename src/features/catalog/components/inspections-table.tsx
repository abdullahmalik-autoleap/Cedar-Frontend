"use client";

import { useLocale, useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { getLocalizedText } from "@/shared/lib/get-localized-text";

import type { CatalogInspectionRow } from "@/features/catalog/lib/catalog-api-types";

import { catalogDisplayTitle } from "@/features/catalog/lib/formatters";

import { CatalogSortableTh } from "./catalog-sortable-th";
import { CatalogTableEmptyHintRow } from "./catalog-table-empty-hint-row";

const INSPECTIONS_COL_COUNT = 2;

const thMuted =
  "border-b border-gray-200 px-2 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-600 dark:border-gray-700 dark:text-gray-400";

interface InspectionsTableProps {
  records: CatalogInspectionRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  loading: boolean;
  emptyHint?: string | null;
}

function inspectionCategoryLabel(row: CatalogInspectionRow, locale: string): string {
  const c = row.category;
  const slices = Array.isArray(c) ? c : c ? [c] : [];
  const labels = slices
    .map((s) => getLocalizedText(s.title ?? null, s.titleFR ?? null, locale))
    .filter((x): x is string => Boolean(x));
  return labels.length > 0 ? labels.join(", ") : "—";
}

function hasMissingFrenchTranslation(row: CatalogInspectionRow): boolean {
  return Boolean(row.title?.trim()) && !row.titleFR?.trim();
}

export const InspectionsTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  loading,
  emptyHint = null,
}: InspectionsTableProps) => {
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
              label={t("colInspectionItemName")}
              field="title"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              sortAscLabel={sortAsc}
              sortDescLabel={sortDesc}
            />
            <th scope="col" className={thMuted}>
              {t("colCategory")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {!loading && records.length === 0 && emptyHint ? (
            <CatalogTableEmptyHintRow colSpan={INSPECTIONS_COL_COUNT} message={emptyHint} />
          ) : (
            records.map((row) => (
              <tr key={row._id} className="hover:bg-slate-50 dark:hover:bg-gray-800/40">
                <td className="px-2 py-2 font-medium text-gray-900 dark:text-gray-100">
                  <div className="flex items-center gap-2">
                    <span>{catalogDisplayTitle(row.title ?? null, row.titleFR ?? null, locale)}</span>
                    {hasMissingFrenchTranslation(row) ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
                        {missingFrenchBadge}
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-2 py-2 text-gray-700 dark:text-gray-300">
                  {inspectionCategoryLabel(row, locale)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </ScrollableTable>
  );
};
