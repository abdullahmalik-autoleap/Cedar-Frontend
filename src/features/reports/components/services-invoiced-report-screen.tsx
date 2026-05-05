"use client";



import { Button } from "@/shared/components/ui/button";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import { KpiMetric } from "@/shared/components/ui/kpi-metric";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import type { ServicesInvoicedBody } from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { SingleSelectGroup } from "@/shared/components/ui/single-select-group";
import { useReferenceData } from "@/shared/hooks/use-reference-data";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { buildWorkboardTagBuckets, toTagChipItems } from "@/shared/lib/tag-domain";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useServicesInvoicedList, useServicesInvoicedStats } from "../hooks/use-services-invoiced-report";
import { ReportPageHeader } from "./report-page-header";

interface ServicesInvoicedFilters {
  tech: string;
  category: string;
  tags: string[];
}

export const ServicesInvoicedReportScreen = () => {
  const t = useTranslations("reports.servicesInvoiced");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const { techs, tags } = useReferenceData(selectedCompanyId, selectedShopId, locationLoading);

  const serviceTags = useMemo(() => buildWorkboardTagBuckets(tags).serviceTags, [tags]);

  const { filters, setFilter, toggleArrayItem, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<ServicesInvoicedFilters>([
      {
        key: "tech",
        label: filterT("tech"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          const tech = techs.find((entry) => entry._id === value);
          return tech ? `${tech.firstName} ${tech.lastName}` : value;
        },
      },
      { key: "category", label: filterT("category"), type: "string", defaultValue: "" },
      {
        key: "tags",
        label: filterT("serviceTags"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
    ] as UrlFilterFieldSchema[]);

  const body = useMemo((): ServicesInvoicedBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: startIso,
      endDate: endIso,
      dateTitle: "Custom",
      skip: 0,
      limit: 50,
      sort: "_id",
      page: 1,
      order: 1,
      tech: filters.tech || null,
      category: filters.category || null,
      shopIds: [selectedShopId],
      tags: filters.tags.length > 0 ? filters.tags : null,
      dateType,
    };
  }, [dateType, endIso, filters, selectedShopId, startIso]);

  const statsQ = useServicesInvoicedStats(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useServicesInvoicedList(body, selectedCompanyId, selectedShopId, locationLoading);
  const rows = listQ.data?.records ?? [];

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  return (
    <div data-testid="services-invoiced-report-screen">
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
        <FilterSection title={filterT("tech")} count={filters.tech ? 1 : 0}>
          <PersonSelect
            items={techs}
            selected={filters.tech ? [filters.tech] : []}
            onSelect={(id) => setFilter("tech", id === filters.tech ? "" : id)}
            placeholder={filterT("all")}
            summaryLabel={
              filters.tech
                ? techs
                    .filter((tech) => tech._id === filters.tech)
                    .map((tech) => `${tech.firstName} ${tech.lastName}`)[0] ?? null
                : null
            }
            multi={false}
          />
        </FilterSection>

        <FilterSection title={filterT("category")} count={filters.category ? 1 : 0}>
          <SingleSelectGroup
            options={[
              { value: "service", label: filterT("categoryService") },
              { value: "labor", label: filterT("categoryLabor") },
              { value: "parts", label: filterT("categoryParts") },
            ]}
            selected={filters.category}
            onSelect={(value) => setFilter("category", value === filters.category ? "" : value)}
            allLabel={filterT("all")}
            onSelectAll={() => setFilter("category", "")}
          />
        </FilterSection>

        {serviceTags.length > 0 ? (
          <FilterSection title={filterT("serviceTags")} count={filters.tags.length}>
            <FilterChipGroup
              items={toTagChipItems(serviceTags)}
              selected={filters.tags}
              onToggle={(id) => toggleArrayItem("tags", id)}
            />
          </FilterSection>
        ) : null}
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
                <Metric label={t("totalPrice")} value={fmt$(statsQ.data?.data?.totalPrice)} helpText={t("helpTotalPrice")} />
                <Metric label={t("totalCost")} value={fmt$(statsQ.data?.data?.totalCost)} helpText={t("helpTotalCost")} />
                <Metric label={t("totalProfit")} value={fmt$(statsQ.data?.data?.totalProfit)} helpText={t("helpTotalProfit")} />
                <Metric label={t("grossMargin")} value={statsQ.data?.data?.totalGrossMargin != null ? `${statsQ.data.data.totalGrossMargin.toFixed(2)}%` : "—"} helpText={t("helpGrossMargin")} />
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
            ) : !rows.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t("empty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCode")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colTitle")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colItemType")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colQty")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colValue")}</th>
                      <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colTotal")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, idx) => (
                      <tr key={row._id ?? idx} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.code ?? row.invCode ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.title ?? "—"}</td>
                        <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.itemType ?? "—"}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.quantity ?? "—"}</td>
                        <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.itemValue)}</td>
                        <td className="py-2 font-mono text-gray-900 dark:text-gray-100">{fmt$(row.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
