"use client";



import { Button } from "@/shared/components/ui/button";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { useLocation } from "@/shared/providers/location-provider";
import { ListPagination } from "@/shared/components/ui/list-pagination";

import { useRepairOrders } from "../hooks/use-repair-orders";
import { useRoFilters } from "../hooks/use-ro-filters";

import { RoToolbar } from "./ro-toolbar";
import { RoFilterPanel } from "./ro-filter-panel";
import { RepairOrdersTable } from "./repair-orders-table";

export const RepairOrdersScreen = () => {
  const t = useTranslations("repairOrders");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const {
    filters,
    setFilter,
    toggleArrayItem,
    clearFilter,
    clearAll,
    activeCount,
  } = useRoFilters();

  const hook = useRepairOrders(
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    filters,
    initialSearch
  );

  return (
    <div
      className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950"
      data-testid="repair-orders-screen"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("title")}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!hook.loading && hook.totalCount > 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {t("totalCount", { count: hook.totalCount })}
              </p>
            ) : null}
          </div>
        </header>

        <div className="mb-4 rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:shadow-none">
          <RoToolbar
            searchTerm={hook.search}
            onSearchChange={hook.setSearch}
            startDate={hook.startDate}
            onStartDateChange={hook.setStartDate}
            endDate={hook.endDate}
            onEndDateChange={hook.setEndDate}
            activeFilterCount={activeCount}
            onToggleFilters={() => setIsFilterOpen((v) => !v)}
            filters={filters}
            onClearFilter={clearFilter}
            techs={hook.techs}
            allTags={hook.tags}
            workflows={hook.workflows}
            disabled={!hook.ready || hook.loading}
            createRepairOrderHref="/repair-orders/new"
          />
          {hook.error ? (
            <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              <p>{hook.error}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
            </div>
          ) : null}
          {!hook.ready ? (
            <p className="px-4 py-5 text-sm text-gray-500 dark:text-gray-400">
              {locationLoading
                ? tCommon("loading")
                : !selectedShopId
                  ? tSidebar("selectLocation")
                  : t("loadError")}
            </p>
          ) : !hook.loading && hook.records.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("noResults")}
            </p>
          ) : (
            <RepairOrdersTable
              records={hook.records}
              sortField={hook.sortField}
              sortOrder={hook.sortOrder}
              onSort={hook.handleSort}
              loading={hook.loading}
            />
          )}
          {hook.ready && !hook.error && (hook.loading || hook.records.length > 0) ? (
            <div className="border-t border-gray-100 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
              <ListPagination
                page={hook.page}
                pageSize={hook.PAGE_SIZE}
                totalCount={hook.totalCount}
                onPageChange={hook.setPage}
                disabled={hook.loading}
                rangeLabel={(start, end, total) => t("pageRange", { start, end, total })}
                previousLabel={t("previous")}
                nextLabel={t("next")}
              />
            </div>
          ) : null}
        </div>
      </div>

      <RoFilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        filters={filters}
        onToggleArrayItem={toggleArrayItem}
        onSetFilter={setFilter}
        onClearAll={clearAll}
        activeCount={activeCount}
        techs={hook.techs}
        allTags={hook.tags}
        workflows={hook.workflows}
      />
    </div>
  );
};
