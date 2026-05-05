"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { GoogleReviewBody } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { SingleSelectGroup } from "@/shared/components/ui/single-select-group";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useGoogleReviewList, useGoogleReviewStats } from "../hooks/use-google-reviews-report";
import { useReportsRange } from "../hooks/use-reports-range";
import { ReportPageHeader } from "./report-page-header";

interface GoogleReviewFilters {
  rating: string;
}

export const GoogleReviewsReportScreen = () => {
  const t = useTranslations("reports.googleReviews");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);

  const { filters, setFilter, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<GoogleReviewFilters>([
      {
        key: "rating",
        label: filterT("rating"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) =>
          typeof value === "string" && value ? `${value}★` : null,
      },
    ] as UrlFilterFieldSchema[]);

  const body = useMemo((): GoogleReviewBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      skip: 0,
      limit: 50,
      sort: "reviewTime",
      order: -1,
      rating: filters.rating ? Number(filters.rating) : null,
      shopIds: [selectedShopId],
    };
  }, [endIso, filters.rating, selectedShopId, startIso]);

  const statsQ = useGoogleReviewStats(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useGoogleReviewList(body, selectedCompanyId, selectedShopId, locationLoading);
  const rows = listQ.data?.records ?? [];

  const fmtDate = (value: string | undefined) => {
    if (!value) return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(d);
  };

  return (
    <div data-testid="google-reviews-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        filterBar={
          <FilterBar
            filtersLabel={filterT("filters")}
            clearAllLabel={filterT("clearAll")}
            removeLabel={filterT("remove")}
            activeCount={activeCount}
            pills={activePills}
            onRemovePill={removeFilter}
            onClearAll={clearAll}
            onTogglePanel={() => setFilterOpen((value) => !value)}
          />
        }
        filterPanel={
          <FilterInlinePanel
            isOpen={filterOpen}
            onClose={() => setFilterOpen(false)}
            title={filterT("panelTitle")}
            clearAllLabel={filterT("clearAll")}
            closeLabel={filterT("close")}
            activeCount={activeCount}
            onClearAll={clearAll}
          >
        <FilterSection title={filterT("rating")} count={filters.rating ? 1 : 0}>
          <SingleSelectGroup
            options={[
              { value: "5", label: "5★" },
              { value: "4", label: "4★" },
              { value: "3", label: "3★" },
              { value: "2", label: "2★" },
              { value: "1", label: "1★" },
            ]}
            selected={filters.rating}
            onSelect={(value) => setFilter("rating", value === filters.rating ? "" : value)}
            allLabel={filterT("all")}
            onSelectAll={() => setFilter("rating", "")}
          />
        </FilterSection>
          </FilterInlinePanel>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          {statsQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("error", { message: toError(statsQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void statsQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : statsQ.isLoading ? (
            <section className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : (
            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("summaryHeading")}</h2>
              <dl className="mt-3 grid gap-3 sm:grid-cols-4">
                <Metric label={t("overallRating")} value={String(statsQ.data?.googleRating?.rating ?? "—")} helpText={t("helpOverallRating")} />
                <Metric label={t("totalReviews")} value={String(statsQ.data?.rating?.totalRecord ?? "—")} helpText={t("helpTotalReviews")} />
                <Metric label={t("fiveStars")} value={String(statsQ.data?.rating?.["5"]?.count ?? "—")} helpText={t("helpFiveStars")} />
                <Metric label={t("oneStar")} value={String(statsQ.data?.rating?.["1"]?.count ?? "—")} helpText={t("helpOneStar")} />
              </dl>
            </section>
          )}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {listQ.error ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("error", { message: toError(listQ.error)?.message ?? "Unknown error" })}</p>
                <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void listQ.refetch()}>{t("retry")}</Button>
              </div>
            ) : listQ.isLoading ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <KpiMetricSkeleton key={idx} />
                ))}
              </div>
            ) : rows.length === 0 ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 space-y-3">
                {rows.map((row, idx) => (
                  <article key={row._id ?? idx} className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{row.customerName ?? t("anonymous")}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{fmtDate(row.reviewTime)}</p>
                    </div>
                    <p className="mt-1 text-sm text-amber-600 dark:text-amber-400">
                      {"★".repeat(Math.max(0, Math.min(5, Math.round(row.rating ?? 0))))}
                    </p>
                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">{row.reviewText ?? "—"}</p>
                    {row.ownerReplyText ? (
                      <p className="mt-2 rounded bg-gray-50 px-2 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                        {t("ownerReply")}: {row.ownerReplyText}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

function Metric({ label, value, helpText }: { label: string; value: string; helpText?: string }) {
  return <KpiMetric label={label} value={value} helpText={helpText} />;
}
