"use client";



import { Button } from "@/shared/components/ui/button";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { formatDashboardCurrency } from "@/features/dashboard/lib/dashboard-formatters";
import type {
  ReportSalesTrendChart,
  ReportSalesTrendKpiRow,
} from "../types/api-report-types";
import { FilterBar } from "@/shared/components/ui/filter-bar";
import { FilterChipGroup } from "@/shared/components/ui/filter-chip-group";
import { FilterInlinePanel } from "@/shared/components/ui/filter-inline-panel";
import { FilterSection } from "@/shared/components/ui/filter-section";
import { KpiMetricSkeleton } from "@/shared/components/ui/kpi-metric";
import { PersonSelect } from "@/shared/components/ui/person-select";
import { SingleSelectGroup } from "@/shared/components/ui/single-select-group";
import { useReferenceData } from "@/shared/hooks/use-reference-data";
import { useUrlFilters, type UrlFilterFieldSchema } from "@/shared/hooks/use-url-filters";
import { buildWorkboardTagBuckets, toTagChipItems } from "@/shared/lib/tag-domain";
import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsRange } from "../hooks/use-reports-range";
import { useSalesTrendListReport, useSalesTrendReport } from "../hooks/use-sales-report-queries";
import { buildDefaultSalesTrendBody } from "../lib/reports-sales-body";
import { generateHeadline } from "../lib/report-headline";
import { ReportHeadline } from "./report-headline";
import { ReportPageHeader } from "./report-page-header";

// Tax is intentionally omitted — per reporting rule §18, sales figures must
// always exclude tax. The Total row below is also recomputed tax-excluded so
// the bars sum cleanly and match the headline KPI.
const CHART_KEYS: (keyof ReportSalesTrendChart)[] = [
  "part", "labor", "tire", "sublet", "other", "discount", "total",
];

interface SalesReportFilters {
  tech: string;
  serviceWriter: string;
  tags: string[];
  customerType: string;
  isFleetCustomer: string;
  isPaidFull: boolean;
  isUnpaid: boolean;
  isPaidPartial: boolean;
  finalizeType: string[];
  thirdPartyAccount: string[];
  companyName: string[];
}

// ── Component ────────────────────────────────────────
export const SalesReportScreen = () => {
  const t = useTranslations("reports.sales");
  const filterT = useTranslations("reports.filters");
  const locale = useLocale();
  const { startIso, endIso, dateType } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const { techs, tags } = useReferenceData(selectedCompanyId, selectedShopId, locationLoading);

  const serviceTags = useMemo(() => buildWorkboardTagBuckets(tags).serviceTags, [tags]);

  const filterSchema = useMemo<UrlFilterFieldSchema[]>(
    () => [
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
      {
        key: "serviceWriter",
        label: filterT("serviceWriter"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          const tech = techs.find((entry) => entry._id === value);
          return tech ? `${tech.firstName} ${tech.lastName}` : value;
        },
      },
      {
        key: "tags",
        label: filterT("serviceTags"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
      { key: "customerType", label: filterT("customerType"), type: "string", defaultValue: "" },
      {
        key: "isFleetCustomer",
        label: filterT("fleet"),
        type: "string",
        defaultValue: "",
        toPillValue: (value: string | string[] | boolean) => {
          if (typeof value !== "string" || !value) return null;
          if (value === "fleet") return filterT("fleetOnly");
          if (value === "retail") return filterT("retailOnly");
          return value;
        },
      },
      { key: "isPaidFull", label: filterT("paidFull"), type: "boolean", defaultValue: false },
      { key: "isUnpaid", label: filterT("unpaid"), type: "boolean", defaultValue: false },
      { key: "isPaidPartial", label: filterT("paidPartial"), type: "boolean", defaultValue: false },
      {
        key: "finalizeType",
        label: filterT("finalizeType"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
      {
        key: "thirdPartyAccount",
        label: filterT("thirdPartyAccount"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
      {
        key: "companyName",
        label: filterT("companyName"),
        type: "string[]",
        defaultValue: [],
        toPillValue: (value: string | string[] | boolean) =>
          Array.isArray(value) && value.length > 0 ? `${value.length}` : null,
      },
    ],
    [filterT, techs]
  );

  const { filters, setFilter, toggleArrayItem, removeFilter, clearAll, activeCount, activePills } =
    useUrlFilters<SalesReportFilters>(filterSchema);

  const body = useMemo(() => {
    if (!selectedShopId) return null;
    return buildDefaultSalesTrendBody(startIso, endIso, [selectedShopId], {
      dateType,
      limit: 50,
      tech: filters.tech || null,
      serviceWriter: filters.serviceWriter || null,
      tags: filters.tags,
      customerType: filters.customerType,
      companyName: filters.companyName,
      isFleetCustomer:
        filters.isFleetCustomer === "fleet"
          ? true
          : filters.isFleetCustomer === "retail"
            ? false
            : null,
      isPaidFull: filters.isPaidFull,
      isUnpaid: filters.isUnpaid,
      isPaidPartial: filters.isPaidPartial,
      finalizeType: filters.finalizeType,
      thirdPartyAccount: filters.thirdPartyAccount,
    });
  }, [selectedShopId, startIso, endIso, dateType, filters]);

  const trendQ = useSalesTrendReport(body, selectedCompanyId, selectedShopId, locationLoading);
  const listQ = useSalesTrendListReport(body, selectedCompanyId, selectedShopId, locationLoading);

  // Build a tax-excluded view of the chart payload so the Composition of sales
  // bars (and Total) align with the rule that all sales figures exclude tax.
  const chart = useMemo<ReportSalesTrendChart | undefined>(() => {
    const raw = trendQ.data?.chart;
    if (!raw) return undefined;
    const tax = typeof raw.tax === "number" ? raw.tax : 0;
    const totalExclTax =
      typeof raw.total === "number" ? raw.total - tax : raw.total;
    return { ...raw, total: totalExclTax };
  }, [trendQ.data?.chart]);
  const chartMax = useMemo(() => {
    if (!chart) return 1;
    let m = 0;
    for (const k of CHART_KEYS) {
      const v = chart[k];
      if (typeof v === "number" && v > m) m = v;
    }
    return m > 0 ? m : 1;
  }, [chart]);

  const fmt$ = (n: number | undefined) =>
    n == null || Number.isNaN(n) ? "—" : formatDashboardCurrency(n, locale);

  const formatKpiValue = (value: number | undefined, unit: string | undefined) => {
    if (value == null || Number.isNaN(value)) return "—";
    if (unit === "c") return fmt$(value);
    if (unit === "p") return `${Math.round(value * 10) / 10}%`;
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
  };

  return (
    <div data-testid="sales-report-screen">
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
        <FilterSection title={filterT("serviceWriter")} count={filters.serviceWriter ? 1 : 0}>
          <PersonSelect
            items={techs}
            selected={filters.serviceWriter ? [filters.serviceWriter] : []}
            onSelect={(id) => setFilter("serviceWriter", id === filters.serviceWriter ? "" : id)}
            placeholder={filterT("all")}
            summaryLabel={
              filters.serviceWriter
                ? techs
                    .filter((tech) => tech._id === filters.serviceWriter)
                    .map((tech) => `${tech.firstName} ${tech.lastName}`)[0] ?? null
                : null
            }
            multi={false}
          />
        </FilterSection>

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

        {serviceTags.length > 0 ? (
          <FilterSection title={filterT("serviceTags")} count={filters.tags.length}>
            <FilterChipGroup
              items={toTagChipItems(serviceTags)}
              selected={filters.tags}
              onToggle={(id) => toggleArrayItem("tags", id)}
            />
          </FilterSection>
        ) : null}

        <FilterSection title={filterT("customerType")} count={filters.customerType ? 1 : 0}>
          <SingleSelectGroup
            options={[
              { value: "Retail", label: filterT("retailOnly") },
              { value: "Fleet", label: filterT("fleetOnly") },
            ]}
            selected={filters.customerType}
            onSelect={(value) => setFilter("customerType", value === filters.customerType ? "" : value)}
            allLabel={filterT("all")}
            onSelectAll={() => setFilter("customerType", "")}
          />
        </FilterSection>

        <FilterSection title={filterT("fleet")} count={filters.isFleetCustomer ? 1 : 0}>
          <SingleSelectGroup
            options={[
              { value: "fleet", label: filterT("fleetOnly") },
              { value: "retail", label: filterT("retailOnly") },
            ]}
            selected={filters.isFleetCustomer}
            onSelect={(value) =>
              setFilter("isFleetCustomer", value === filters.isFleetCustomer ? "" : value)
            }
            allLabel={filterT("all")}
            onSelectAll={() => setFilter("isFleetCustomer", "")}
          />
        </FilterSection>

        <FilterSection
          title={filterT("paymentStatus")}
          count={[filters.isPaidFull, filters.isUnpaid, filters.isPaidPartial].filter(Boolean).length}
        >
          <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isPaidFull}
                onChange={() => setFilter("isPaidFull", !filters.isPaidFull)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("paidFull")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isPaidPartial}
                onChange={() => setFilter("isPaidPartial", !filters.isPaidPartial)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("paidPartial")}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-700 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-800">
              <input
                type="checkbox"
                checked={filters.isUnpaid}
                onChange={() => setFilter("isUnpaid", !filters.isUnpaid)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 dark:border-gray-600 dark:bg-gray-800"
              />
              {filterT("unpaid")}
            </label>
          </div>
        </FilterSection>

        <FilterSection title={filterT("finalizeType")} count={filters.finalizeType.length}>
          <FilterChipGroup
            items={[
              { id: "fullyPaid", label: filterT("paidFull") },
              { id: "partiallyPaid", label: filterT("paidPartial") },
              { id: "notFinalized", label: filterT("unpaid") },
              { id: "accountsReceivable", label: filterT("accountsReceivable") },
            ]}
            selected={filters.finalizeType}
            onToggle={(id) => toggleArrayItem("finalizeType", id)}
          />
        </FilterSection>

        <FilterSection title={filterT("thirdPartyAccount")} count={filters.thirdPartyAccount.length}>
          <StringArrayInput
            value={filters.thirdPartyAccount}
            onChange={(next) => setFilter("thirdPartyAccount", next)}
            placeholder={filterT("csvPlaceholder")}
          />
        </FilterSection>

        <FilterSection title={filterT("companyName")} count={filters.companyName.length}>
          <StringArrayInput
            value={filters.companyName}
            onChange={(next) => setFilter("companyName", next)}
            placeholder={filterT("csvPlaceholder")}
          />
        </FilterSection>
          </FilterInlinePanel>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("noShop")}</p>
      ) : (
        <>
          <ReportHeadline
            {...(() => {
              const firstKpi = trendQ.data?.data?.[0];
              const currentExclTax = firstKpi ? pickKpiSalesExclTax(firstKpi) : undefined;
              const pct = firstKpi?.perc?.value;
              const priorExclTax =
                currentExclTax != null && pct != null && 1 + pct / 100 !== 0
                  ? currentExclTax / (1 + pct / 100)
                  : undefined;
              return generateHeadline(
                [
                  {
                    label: t("headlineSales"),
                    current: currentExclTax,
                    prior: priorExclTax,
                    formattedCurrent: fmt$(currentExclTax),
                  },
                ],
                t("headlineFallback")
              );
            })()}
          />

          {trendQ.error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p>{t("trendError", { message: toError(trendQ.error)?.message ?? "Unknown error" })}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void trendQ.refetch()}>{t("retry")}</Button>
            </div>
          ) : null}

          {trendQ.isLoading ? (
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <KpiMetricSkeleton key={idx} />
              ))}
            </section>
          ) : (
            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("kpiHeading")}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(trendQ.data?.data ?? []).map((row, i) => {
                  const displayValue =
                    row.valueUnit === "c" ? pickKpiSalesExclTax(row) : row.value;
                  return (
                  <li
                    key={`${row.title ?? "kpi"}-${i}`}
                    className="rounded-lg border border-gray-100 bg-slate-50 p-3 dark:border-gray-600 dark:bg-gray-800"
                  >
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{row.title ?? "—"}</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-gray-900 dark:text-gray-100">
                      {formatKpiValue(displayValue, row.valueUnit)}
                    </p>
                    {row.perc?.value != null ? (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("kpiVsPrior", { value: Math.round(row.perc.value * 10) / 10 })}
                      </p>
                    ) : null}
                  </li>
                  );
                })}
              </ul>
            </section>
          )}

          {chart ? (
            <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("compositionHeading")}</h2>
              <ul className="mt-3 space-y-2" aria-label={t("compositionAria")}>
                {sortedChartEntries(chart, t).map(({ key, value, pct }) => (
                  <li key={key} className="flex items-center gap-2 text-sm">
                    <span className="w-28 shrink-0 text-gray-600 dark:text-gray-300">{t(`chart.${key}`)}</span>
                    <div className="h-2 min-w-0 flex-1 rounded-full bg-gray-100 dark:bg-gray-800">
                      <div className="h-2 rounded-full bg-teal-600 dark:bg-teal-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-24 shrink-0 text-right font-mono text-gray-800 dark:text-gray-100">
                      {fmt$(value)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t("listHeading")}</h2>
            {listQ.error ? (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                <p>{t("listError", { message: toError(listQ.error)?.message ?? "Unknown error" })}</p>
                <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void listQ.refetch()}>{t("retry")}</Button>
              </div>
            ) : listQ.isLoading ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <KpiMetricSkeleton key={idx} />
                ))}
              </div>
            ) : !listQ.data?.records?.length ? (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400" role="status">{t("listEmpty")}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCode")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colCustomer")}</th>
                      <th className="py-2 pr-2 font-medium text-gray-600 dark:text-gray-300">{t("colVehicle")}</th>
                      <th className="py-2 pr-2 text-right font-medium text-gray-600 dark:text-gray-300">{t("colTotal")}</th>
                      <th className="py-2 font-medium text-gray-600 dark:text-gray-300">{t("colOpen")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listQ.data.records.map((row, idx) => {
                      const href = row.code
                        ? `/repair-orders?search=${encodeURIComponent(row.code)}`
                        : "/repair-orders";
                      const total = pickSalesExclTax(row.total);
                      return (
                        <tr key={row._id ?? `${row.code}-${idx}`} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 pr-2 font-mono text-gray-900 dark:text-gray-100">{row.code ?? "—"}</td>
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">
                            {row.customer?.displayName ?? row.customer?.fullName ?? "—"}
                          </td>
                          <td className="py-2 pr-2 text-gray-700 dark:text-gray-200">{row.vehicle?.name ?? "—"}</td>
                          <td className="py-2 pr-2 text-right font-mono text-gray-900 dark:text-gray-100">{fmt$(total)}</td>
                          <td className="py-2">
                            <Link
                              href={href}
                              className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
                              data-testid={idx === 0 ? "sales-row-open-ro" : undefined}
                            >
                              {t("openInRepairOrders")}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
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

/**
 * Extract a tax-excluded sales value from a salesTrend KPI row.
 * Per reporting rule §18, every sales KPI must exclude tax.
 *
 * The API exposes both `value` (tax-inclusive) and `valueWithoutTax` on each
 * row. Prefer `valueWithoutTax` when present; otherwise derive it from
 * `value − passThroughTax`. As a last resort, return the raw value so
 * non-currency KPIs (counts, hours, percentages) still render.
 */
function pickKpiSalesExclTax(row: ReportSalesTrendKpiRow): number | undefined {
  if (typeof row.valueWithoutTax === "number" && Number.isFinite(row.valueWithoutTax)) {
    return row.valueWithoutTax;
  }
  if (
    typeof row.value === "number" &&
    typeof row.passThroughTax === "number" &&
    Number.isFinite(row.value) &&
    Number.isFinite(row.passThroughTax)
  ) {
    return row.value - row.passThroughTax;
  }
  return row.value;
}

/**
 * Extract the per-invoice sales total excluding tax from the salesTrendList row.
 * The API returns `total.afterDiscount` (sales after discounts, before tax).
 * Falls back through other plausible keys to stay resilient to schema drift.
 * Per the reporting rule (§18), all sales figures must exclude tax.
 */
function pickSalesExclTax(total: Record<string, unknown> | undefined): number | undefined {
  if (!total || typeof total !== "object") return undefined;
  const candidates = ["afterDiscount", "salesWithOutTax", "netTotal", "total"] as const;
  for (const key of candidates) {
    const raw = total[key];
    if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  }
  const grand = total.grand ?? total.afterTax;
  const tax = total.taxedAmount;
  if (typeof grand === "number" && typeof tax === "number") return grand - tax;
  return undefined;
}

/** Sort composition bars by value descending (Section 6a: always sort by value, not alphabetically) */
function sortedChartEntries(
  chart: ReportSalesTrendChart,
  _t: (key: string) => string
): { key: string; value: number; pct: number }[] {
  const entries = CHART_KEYS.map((key) => {
    const raw = chart[key];
    return { key, value: typeof raw === "number" ? raw : 0 };
  }).filter((entry) => entry.value > 0);

  entries.sort((a, b) => b.value - a.value);

  const max = entries[0]?.value ?? 1;
  return entries.map((entry) => ({
    ...entry,
    pct: Math.min(100, Math.round((entry.value / max) * 100)),
  }));
}

function StringArrayInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  return (
    <input
      type="text"
      value={value.join(", ")}
      onChange={(e) => {
        const next = e.target.value
          .split(",")
          .map((entry) => entry.trim())
          .filter(Boolean);
        onChange(next);
      }}
      placeholder={placeholder}
      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs text-gray-700 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
    />
  );
}
