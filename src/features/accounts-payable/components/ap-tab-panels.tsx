"use client";



import { Button } from "@/shared/components/ui/button";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { useLocation } from "@/shared/providers/location-provider";

import { useApSuppliers } from "@/features/accounts-payable/hooks/use-ap-suppliers";
import { usePurchaseOrders } from "@/features/accounts-payable/hooks/use-purchase-orders";
import type { APTabId } from "@/features/accounts-payable/types";

import { ApPagination } from "./ap-pagination";
import { ApSuppliersFilters } from "./ap-suppliers-filters";
import { PurchaseOrdersFilters } from "./purchase-orders-filters";
import { PurchaseOrdersTable } from "./purchase-orders-table";
import { ReportingSection } from "./reporting-section";
import { SuppliersTable } from "./suppliers-table";

function PurchaseOrdersSection() {
  const t = useTranslations("accountsPayable");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const searchParams = useSearchParams();
  const supplierFromUrl = searchParams.get("supplier");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = usePurchaseOrders(
    selectedCompanyId,
    selectedShopId,
    locationLoading,
    supplierFromUrl
  );

  return (
    <>
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900 md:p-4">
        <PurchaseOrdersFilters
          orderSource={hook.orderSource}
          onOrderSourceChange={hook.setOrderSource}
          search={hook.search}
          onSearchChange={hook.setSearch}
          statusFilter={hook.statusFilter}
          onStatusFilterChange={hook.setStatusFilter}
          payableStatusFilter={hook.payableStatusFilter}
          onPayableStatusFilterChange={hook.setPayableStatusFilter}
          itemTypeFilter={hook.itemTypeFilter}
          onItemTypeFilterChange={hook.setItemTypeFilter}
          disabled={!hook.ready || hook.loading}
        />
      </div>
      {hook.error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{hook.error}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
        </div>
      ) : null}
      {!hook.ready ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {locationLoading
            ? tCommon("loading")
            : !selectedShopId
              ? tSidebar("selectLocation")
              : t("loadError")}
        </p>
      ) : !hook.loading && hook.records.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white py-12 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
          {t("noResults")}
        </p>
      ) : (
        <>
          {/* Hold back the merged "all" list until both manual + online sources
              have settled. Otherwise manual rows flash in alone, then the
              whole table reshuffles when the slower online source arrives. */}
          <PurchaseOrdersTable
            records={hook.initialLoading ? [] : hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
            showSourceColumn={hook.showSourceColumn}
          />
          {hook.initialLoading ? null : (
            <div className="mt-4">
              <ApPagination
                page={hook.page}
                pageSize={hook.PAGE_SIZE}
                totalCount={hook.totalCount}
                onPageChange={hook.setPage}
                disabled={hook.loading}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}

function SuppliersSection() {
  const t = useTranslations("accountsPayable");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useApSuppliers(selectedCompanyId, selectedShopId, locationLoading);

  return (
    <>
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900 md:p-4">
        <ApSuppliersFilters
          search={hook.search}
          onSearchChange={hook.setSearch}
          activeOnly={hook.activeOnly}
          onActiveOnlyChange={hook.setActiveOnly}
          disabled={!hook.ready || hook.loading}
        />
      </div>
      {hook.error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{hook.error}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
        </div>
      ) : null}
      {!hook.ready ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {locationLoading
            ? tCommon("loading")
            : !selectedShopId
              ? tSidebar("selectLocation")
              : t("loadError")}
        </p>
      ) : !hook.loading && hook.records.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white py-12 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
          {t("noResults")}
        </p>
      ) : (
        <>
          <SuppliersTable
            records={hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
          />
          <div className="mt-4">
            <ApPagination
              page={hook.page}
              pageSize={hook.PAGE_SIZE}
              totalCount={hook.totalCount}
              onPageChange={hook.setPage}
              disabled={hook.loading}
            />
          </div>
        </>
      )}
    </>
  );
}

export interface ApTabPanelsProps {
  activeTab: APTabId;
}

export const ApTabPanels = ({ activeTab }: ApTabPanelsProps) => {
  const searchParams = useSearchParams();
  const supplierFromUrl = searchParams.get("supplier");
  const purchaseOrdersKey =
    supplierFromUrl != null && supplierFromUrl !== ""
      ? `po-supplier:${supplierFromUrl}`
      : "po-default";

  if (activeTab === "purchaseOrders") {
    return <PurchaseOrdersSection key={purchaseOrdersKey} />;
  }
  if (activeTab === "suppliers") {
    return <SuppliersSection key={activeTab} />;
  }
  if (activeTab === "reporting") {
    return <ReportingSection key={activeTab} />;
  }
  return null;
};
