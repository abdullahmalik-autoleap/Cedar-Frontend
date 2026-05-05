"use client";

import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { SortableTh } from "@/shared/components/ui/sortable-th";

import type { ReviewSortField, ReviewTableRow } from "@/features/reviews/types";

// ── Types ────────────────────────────────────────────

interface ReviewsTableProps {
  rows: ReviewTableRow[];
  loading?: boolean;
}

// ── Helpers ─────────────────────────────────────────

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = parseISO(iso);
    return format(d, "MMM d, yyyy");
  } catch {
    return "—";
  }
}

function compareRows(
  a: ReviewTableRow,
  b: ReviewTableRow,
  field: ReviewSortField,
  order: 1 | -1
): number {
  const flip = order;
  switch (field) {
    case "customer":
      return flip * (a.customer?.fullName ?? "").localeCompare(b.customer?.fullName ?? "");
    case "rating":
      return flip * ((a.rating ?? 0) - (b.rating ?? 0));
    case "date": {
      const ta = Date.parse(a.reviewTime);
      const tb = Date.parse(b.reviewTime);
      const sa = Number.isFinite(ta) ? ta : 0;
      const sb = Number.isFinite(tb) ? tb : 0;
      return flip * (sa - sb);
    }
    case "orderCode":
      return flip *
        (a.estimate?.code ?? "").localeCompare(b.estimate?.code ?? "", undefined, { numeric: true });
    case "source":
      return flip * a.source.localeCompare(b.source);
    default:
      return 0;
  }
}

function StarRating({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex gap-0.5 text-amber-500" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 shrink-0 ${n <= value ? "fill-current" : "fill-none opacity-30"}`}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

// ── Component ────────────────────────────────────────

export const ReviewsTable = ({ rows, loading }: ReviewsTableProps) => {
  const t = useTranslations("reviews");
  const [sortField, setSortField] = useState<ReviewSortField>("date");
  const [sortOrder, setSortOrder] = useState<1 | -1>(-1);

  function handleSort(field: string) {
    const f = field as ReviewSortField;
    if (f === sortField) {
      setSortOrder((o) => (o === 1 ? -1 : 1));
    } else {
      setSortField(f);
      setSortOrder(f === "date" ? -1 : 1);
    }
  }

  const sorted = useMemo(
    () => [...rows].sort((a, b) => compareRows(a, b, sortField, sortOrder)),
    [rows, sortField, sortOrder]
  );

  const thClass =
    "border-b border-gray-200 bg-slate-50 px-3 py-2 text-left text-xs dark:border-gray-700 dark:bg-gray-800/80";
  const tdClass =
    "border-b border-gray-100 px-3 py-2 text-sm text-gray-900 dark:border-gray-800 dark:text-gray-100";

  return (
    <section aria-labelledby="reviews-table-heading">
      <h2 id="reviews-table-heading" className="mb-3 text-lg font-semibold text-gray-900 dark:text-gray-100">
        {t("recentReviews")}
      </h2>
      <ScrollableTable loading={loading}>
        <table className="w-full min-w-[980px] table-fixed border-collapse font-sans">
          <thead className="sticky top-0 z-10">
            <tr>
              <SortableTh
                label={t("columnCustomer")}
                field="customer"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={handleSort}
                sortAscLabel={t("sortAsc")}
                sortDescLabel={t("sortDesc")}
                className={`${thClass} w-[22%]`}
              />
              <SortableTh
                label={t("columnRating")}
                field="rating"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={handleSort}
                sortAscLabel={t("sortAsc")}
                sortDescLabel={t("sortDesc")}
                className={`${thClass} w-[18%]`}
              />
              <SortableTh
                label={t("columnDate")}
                field="date"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={handleSort}
                sortAscLabel={t("sortAsc")}
                sortDescLabel={t("sortDesc")}
                className={`${thClass} w-[18%]`}
              />
              <SortableTh
                label={t("columnOrder")}
                field="orderCode"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={handleSort}
                sortAscLabel={t("sortAsc")}
                sortDescLabel={t("sortDesc")}
                className={`${thClass} w-[14%]`}
              />
              <SortableTh
                label={t("columnSource")}
                field="source"
                currentField={sortField}
                currentOrder={sortOrder}
                onSort={handleSort}
                sortAscLabel={t("sortAsc")}
                sortDescLabel={t("sortDesc")}
                className={`${thClass} w-[12%]`}
              />
              <th className={`${thClass} w-[18%]`}>{t("columnFeedback")}</th>
              <th className={`${thClass} w-[10%]`}>{t("columnReply")}</th>
            </tr>
          </thead>
          <tbody>
            {loading && sorted.length === 0
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`sk-${i}`}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className={tdClass}>
                        <div className="h-4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                      </td>
                    ))}
                  </tr>
                ))
              : null}
            {!loading && sorted.length === 0 ? (
              <tr>
                <td colSpan={7} className={`${tdClass} py-8 text-center text-gray-500 dark:text-gray-400`}>
                  {t("noReviews")}
                </td>
              </tr>
            ) : null}
            {!loading &&
              sorted.map((row) => (
                <tr key={`${row._id}-${row.source}`}>
                  <td className={tdClass}>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {row.customer?.fullName || "—"}
                    </span>
                  </td>
                  <td className={tdClass}>
                    <StarRating
                      value={row.rating ?? 0}
                      label={t("ratingStarsAria", { count: row.rating ?? 0 })}
                    />
                  </td>
                  <td className={`${tdClass} tabular-nums text-gray-600 dark:text-gray-400`}>
                    {formatShortDate(row.reviewTime)}
                  </td>
                  <td className={`${tdClass} font-mono text-sm text-gray-800 dark:text-gray-200`}>
                    {row.estimate?.code || "—"}
                  </td>
                  <td className={tdClass}>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.source === "google"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-200"
                          : "bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
                      }`}
                    >
                      {row.source === "google" ? t("sourceGoogle") : t("sourceInternal")}
                    </span>
                  </td>
                  <td className={`${tdClass} max-w-[200px] truncate text-gray-600 dark:text-gray-400`}>
                    {row.feedback?.trim() ? row.feedback.trim() : "—"}
                  </td>
                  <td className={`${tdClass} text-gray-700 dark:text-gray-300`}>
                    {row.reviewReply?.comment ? t("replyYes") : t("replyNo")}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </ScrollableTable>
    </section>
  );
};
