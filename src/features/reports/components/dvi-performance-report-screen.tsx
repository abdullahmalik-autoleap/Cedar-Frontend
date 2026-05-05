"use client"; // Client: tab, filter, and export state

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Download, FlaskConical } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { useLocation } from "@/shared/providers/location-provider";
import { toError } from "@/shared/lib/to-error";

import { useDviPerformanceReport } from "../hooks/use-dvi-performance-report";
import { apiScope } from "../types";
import { ReportPageHeader } from "./report-page-header";
import { DviPerformanceKpis } from "./dvi-performance/dvi-performance-kpis";
import {
  DviPerformanceHeatmap,
  DviHeatmapUnavailable,
} from "./dvi-performance/dvi-performance-heatmap";
import { DviPerformanceMechanicTable } from "./dvi-performance/dvi-performance-mechanic-table";
import { DviPerformanceOutliers } from "./dvi-performance/dvi-performance-outliers";
import { DviPerformanceDataQualityCard } from "./dvi-performance/dvi-performance-data-quality";
import {
  DviPerformanceFilters,
  getActiveBandId,
} from "./dvi-performance/dvi-performance-filters";

type TabId = "mechanic" | "heatmap";

export const DviPerformanceReportScreen = () => {
  const t = useTranslations("reports.dviPerformance");
  const { selectedCompanyId, selectedShopId, shops, loading: locationLoading } = useLocation();
  const [activeTab, setActiveTab] = useState<TabId>("mechanic");
  const [isExporting, setIsExporting] = useState(false);

  // Show preview data for Kanata Automotive while the live endpoint is being deployed.
  const useMockData = useMemo(() => {
    const shopName = shops.find((s) => s._id === selectedShopId)?.name ?? "";
    return shopName.toLowerCase().includes("kanata");
  }, [shops, selectedShopId]);

  const report = useDviPerformanceReport(selectedCompanyId, selectedShopId, locationLoading, {
    useMockData,
  });
  const scope = apiScope(selectedCompanyId, selectedShopId);

  const handleExportCsv = async () => {
    if (!report.currentBody) return;
    setIsExporting(true);
    try {
      toast.error(t("exportError", { message: "Export not available — services layer removed" }));
    } catch (err) {
      toast.error(t("exportError", { message: toError(err)?.message ?? "Unknown error" }));
    } finally {
      setIsExporting(false);
    }
  };

  const activeBandId = getActiveBandId(
    report.filters.recommendationRateMin,
    report.filters.recommendationRateMax
  );

  const tabCls = (id: TabId) =>
    `rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
      activeTab === id
        ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200 dark:bg-teal-950/20 dark:text-teal-300 dark:ring-teal-800/40"
        : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1A2234]"
    }`;

  const showFilters = report.hasFullData && activeTab === "heatmap";

  return (
    <div data-testid="dvi-performance-report-screen">
      <ReportPageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        showDateBasis={false}
        actions={
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleExportCsv()}
            disabled={report.isLoading || isExporting || !report.currentBody}
          >
            <Download className="mr-1.5 h-4 w-4" strokeWidth={1.5} />
            {isExporting ? t("exporting") : t("exportCsv")}
          </Button>
        }
      />

      {!selectedShopId ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t("noShop")}</p>
      ) : report.isLoading ? (
        <div className="space-y-4">
          <DviPerformanceKpis summary={null} isLoading />
        </div>
      ) : report.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-200">
          <p>{t("error", { message: toError(report.error)?.message ?? "Unknown error" })}</p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="mt-2"
            onClick={() => {
              void report.aggregateQuery.refetch();
              void report.heatmapQuery.refetch();
            }}
          >
            {t("retry")}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Preview banner — only shown when Kanata mock data is active */}
          {useMockData ? (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800/30 dark:bg-amber-950/20 dark:text-amber-400">
              <FlaskConical className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              {t("previewBanner")}
            </div>
          ) : null}

          {/* KPI strip */}
          <DviPerformanceKpis summary={report.summary} isLoading={false} />

          {/* Tab bar */}
          <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
            <button
              type="button"
              className={tabCls("mechanic")}
              onClick={() => setActiveTab("mechanic")}
              aria-selected={activeTab === "mechanic"}
              role="tab"
            >
              {t("tabByMechanic")}
            </button>
            <button
              type="button"
              className={tabCls("heatmap")}
              onClick={() => setActiveTab("heatmap")}
              aria-selected={activeTab === "heatmap"}
              role="tab"
            >
              {t("tabHeatmap")}
            </button>
          </div>

          {/* Heatmap filters — only visible on heatmap tab when data is available */}
          {showFilters ? (
            <DviPerformanceFilters
              mechanics={report.mechanics}
              search={report.filters.search}
              selectedMechanicIds={report.filters.mechanicIds}
              includeUnassigned={report.filters.includeUnassigned}
              requiredOnly={report.filters.requiredOnly}
              mediaRequiredOnly={report.filters.mediaRequiredOnly}
              activeBandId={activeBandId}
              activeFilterCount={report.activeFilterCount}
              onSearch={report.setSearch}
              onToggleMechanic={report.toggleMechanic}
              onToggleUnassigned={() =>
                report.setIncludeUnassigned(!report.filters.includeUnassigned)
              }
              onToggleRequiredOnly={report.toggleRequiredOnly}
              onToggleMediaRequiredOnly={report.toggleMediaRequiredOnly}
              onSetRateBand={(min, max) => report.setRateBand(min, max)}
              onClearAll={report.clearFilters}
              unassignedCount={report.dataQuality?.unassignedCount ?? 0}
            />
          ) : null}

          {/* Tab panels */}
          {activeTab === "mechanic" ? (
            <div className="space-y-4">
              <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243044] dark:bg-[#111827]">
                <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {t("mechanicTableHeading")}
                </h2>
                {report.mechanics.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400" role="status">
                    {t("empty")}
                  </p>
                ) : (
                  <DviPerformanceMechanicTable mechanics={report.mechanics} />
                )}
              </section>

              {report.outliers.length > 0 ? (
                <div>
                  <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {t("outliersHeading")}
                  </h2>
                  <DviPerformanceOutliers outliers={report.outliers} />
                </div>
              ) : null}

              {report.dataQuality ? (
                <DviPerformanceDataQualityCard dataQuality={report.dataQuality} />
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              {report.hasFullData && report.itemRows.length > 0 ? (
                <>
                  <section>
                    <h2 className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {t("heatmapHeading")}
                    </h2>
                    <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                      {t("heatmapSubtitle")}
                    </p>
                    <DviPerformanceHeatmap
                      categories={report.categories}
                      itemRows={report.itemRows}
                      mechanics={report.mechanics}
                      sort={report.filters.sort}
                      order={report.filters.order}
                      onSort={report.setSort}
                    />
                  </section>

                  {report.dataQuality ? (
                    <DviPerformanceDataQualityCard dataQuality={report.dataQuality} />
                  ) : null}
                </>
              ) : (
                <DviHeatmapUnavailable />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
