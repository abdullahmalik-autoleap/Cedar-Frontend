"use client";



import { Button } from "@/shared/components/ui/button";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { ListPagination } from "@/shared/components/ui/list-pagination";
import { useLocation } from "@/shared/providers/location-provider";
import {
  PrintStickerDialog,
  PrinterStatusIndicator,
  buildTireStorageSeed,
  usePrintAgent,
} from "@/features/printing";

import { useTireStorage } from "@/features/inventory/hooks/use-tire-storage";
import { useInventoryCores } from "@/features/inventory/hooks/use-inventory-cores";
import { useInventoryLocations } from "@/features/inventory/hooks/use-inventory-locations";
import { useInventoryReturns } from "@/features/inventory/hooks/use-inventory-returns";
import { useInventoryStock } from "@/features/inventory/hooks/use-inventory-stock";
import { useStockTransfers } from "@/features/inventory/hooks/use-stock-transfers";
import type { TireStorageRecord } from "@/features/inventory/types";
import type { InventoryTabId } from "@/features/inventory/types";

import { AddLocationFlyout } from "./add-location-flyout";
import { CoresFilters } from "./cores-filters";
import { CoresTable } from "./cores-table";
import { LocationsFilters } from "./locations-filters";
import { LocationsTable } from "./locations-table";
import { ReturnsFilters } from "./returns-filters";
import { ReturnsTable } from "./returns-table";
import { StockFilters } from "./stock-filters";
import { StockKpiStrip } from "./stock-kpi-strip";
import { StockTable } from "./stock-table";
import { StockTransfersFilters } from "./stock-transfers-filters";
import { StockTransfersTable } from "./stock-transfers-table";
import { TireStorageFilters } from "./tire-storage-filters";
import { TireStorageTable } from "./tire-storage-table";

// ── Shared section wrapper ─────────────────────────────────────

interface SectionShellProps {
  hook: {
    ready: boolean;
    loading: boolean;
    error: string | null;
    records: unknown[];
    page: number;
    setPage: (p: number) => void;
    PAGE_SIZE: number;
    totalCount: number;
    refetchList: () => void;
  };
  locationLoading: boolean;
  selectedShopId: string | null;
  filters: React.ReactNode;
  table: React.ReactNode;
}

function SectionShell({
  hook,
  locationLoading,
  selectedShopId,
  filters,
  table,
}: SectionShellProps) {
  const t = useTranslations("inventory");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");

  return (
    <>
      <div className="mb-4 rounded-lg border border-slate-200 bg-white p-3 dark:border-[#243044] dark:bg-[#111827] md:p-4">
        {filters}
      </div>
      {hook.error ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p>{hook.error}</p>
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
        </div>
      ) : null}
      {!hook.ready ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {locationLoading
            ? tCommon("loading")
            : !selectedShopId
              ? tSidebar("selectLocation")
              : t("loadError")}
        </p>
      ) : !hook.loading && hook.records.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white py-12 text-center text-sm text-slate-500 dark:border-[#243044] dark:bg-[#111827] dark:text-slate-400">
          {t("noResults")}
        </p>
      ) : (
        <>
          {table}
          <div className="mt-4">
            <ListPagination
              page={hook.page}
              pageSize={hook.PAGE_SIZE}
              totalCount={hook.totalCount}
              onPageChange={hook.setPage}
              rangeLabel={(s, e, total) => t("paginationRange", { start: s, end: e, total })}
              previousLabel={t("paginationPrev")}
              nextLabel={t("paginationNext")}
              disabled={hook.loading}
            />
          </div>
        </>
      )}
    </>
  );
}

// ── Tab section components ─────────────────────────────────────

function PartsStockSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useInventoryStock(selectedCompanyId, selectedShopId, locationLoading, "Part");

  return (
    <SectionShell
      hook={hook}
      locationLoading={locationLoading}
      selectedShopId={selectedShopId}
      filters={
        <StockFilters
          search={hook.search}
          onSearchChange={hook.setSearch}
          activeStatus={hook.activeStatus}
          onActiveStatusChange={hook.setActiveStatus}
          supplier={hook.supplier}
          onSupplierChange={hook.setSupplier}
          stockHealth={hook.stockHealth}
          onStockHealthChange={hook.setStockHealth}
          category={hook.category}
          onCategoryChange={hook.setCategory}
          disabled={!hook.ready || hook.loading}
        />
      }
      table={
        <>
          <StockKpiStrip records={hook.records} totalCount={hook.totalCount} />
          <StockTable
            records={hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
            hideTireSize
          />
        </>
      }
    />
  );
}

function TireStockSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useInventoryStock(selectedCompanyId, selectedShopId, locationLoading, "Tire");

  return (
    <SectionShell
      hook={hook}
      locationLoading={locationLoading}
      selectedShopId={selectedShopId}
      filters={
        <StockFilters
          search={hook.search}
          onSearchChange={hook.setSearch}
          activeStatus={hook.activeStatus}
          onActiveStatusChange={hook.setActiveStatus}
          supplier={hook.supplier}
          onSupplierChange={hook.setSupplier}
          stockHealth={hook.stockHealth}
          onStockHealthChange={hook.setStockHealth}
          category={hook.category}
          onCategoryChange={hook.setCategory}
          disabled={!hook.ready || hook.loading}
        />
      }
      table={
        <>
          <StockKpiStrip records={hook.records} totalCount={hook.totalCount} />
          <StockTable
            records={hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
          />
        </>
      }
    />
  );
}

function StockTransfersSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useStockTransfers(selectedCompanyId, selectedShopId, locationLoading);

  return (
    <SectionShell
      hook={hook}
      locationLoading={locationLoading}
      selectedShopId={selectedShopId}
      filters={
        <StockTransfersFilters
          search={hook.search}
          onSearchChange={hook.setSearch}
          statusFilter={hook.statusFilter}
          onStatusFilterChange={hook.setStatusFilter}
          disabled={!hook.ready || hook.loading}
        />
      }
      table={
        <StockTransfersTable
          records={hook.records}
          sortField={hook.sortField}
          sortOrder={hook.sortOrder}
          onSort={hook.handleSort}
          loading={hook.loading}
        />
      }
    />
  );
}

function LocationsSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useInventoryLocations(selectedCompanyId, selectedShopId, locationLoading);
  const [flyoutOpen, setFlyoutOpen] = useState(false);

  return (
    <>
      <SectionShell
        hook={hook}
        locationLoading={locationLoading}
        selectedShopId={selectedShopId}
        filters={
          <LocationsFilters
            search={hook.search}
            onSearchChange={hook.setSearch}
            activeFilter={hook.activeFilter}
            onActiveFilterChange={hook.setActiveFilter}
            onAddLocation={() => setFlyoutOpen(true)}
            disabled={!hook.ready || hook.loading}
          />
        }
        table={
          <LocationsTable
            records={hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
          />
        }
      />
      <AddLocationFlyout
        open={flyoutOpen}
        onClose={() => setFlyoutOpen(false)}
        createMutation={hook.createMutation}
      />
    </>
  );
}

function ReturnsSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useInventoryReturns(selectedCompanyId, selectedShopId, locationLoading);

  return (
    <SectionShell
      hook={hook}
      locationLoading={locationLoading}
      selectedShopId={selectedShopId}
      filters={
        <ReturnsFilters
          returnTab={hook.returnTab}
          onReturnTabChange={hook.setReturnTab}
          search={hook.search}
          onSearchChange={hook.setSearch}
          selectedSuppliers={hook.selectedSuppliers}
          onToggleSupplier={hook.toggleSupplier}
          selectedStatuses={hook.selectedStatuses}
          onToggleStatus={hook.toggleStatus}
          selectedCompanyId={selectedCompanyId}
          selectedShopId={selectedShopId}
          disabled={!hook.ready || hook.loading}
        />
      }
      table={
        <ReturnsTable
          records={hook.records}
          sortField={hook.sortField}
          sortOrder={hook.sortOrder}
          onSort={hook.handleSort}
          loading={hook.loading}
          returnTab={hook.returnTab}
          changeReturnStatus={hook.ready ? hook.changeReturnStatus : undefined}
          completeReturnRefund={hook.ready ? hook.completeReturnRefund : undefined}
          returnStatusMutationPending={hook.returnStatusMutationPending}
        />
      }
    />
  );
}

function CoresSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useInventoryCores(selectedCompanyId, selectedShopId, locationLoading);

  return (
    <SectionShell
      hook={hook}
      locationLoading={locationLoading}
      selectedShopId={selectedShopId}
      filters={
        <CoresFilters
          search={hook.search}
          onSearchChange={hook.setSearch}
          disabled={!hook.ready || hook.loading}
        />
      }
      table={
        <CoresTable
          records={hook.records}
          sortField={hook.sortField}
          sortOrder={hook.sortOrder}
          onSort={hook.handleSort}
          loading={hook.loading}
        />
      }
    />
  );
}

function TireStorageSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useTireStorage(selectedCompanyId, selectedShopId, locationLoading);
  const printAgent = usePrintAgent();
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<TireStorageRecord | null>(null);

  const handleOpenPrint = (record: TireStorageRecord) => {
    setSelectedRecord(record);
    setIsPrintOpen(true);
  };

  useEffect(() => {
    void printAgent.refreshPrinters();
  }, [printAgent.refreshPrinters]);

  return (
    <>
      <SectionShell
        hook={hook}
        locationLoading={locationLoading}
        selectedShopId={selectedShopId}
        filters={
          <div className="space-y-3">
            <div className="flex justify-end">
              <PrinterStatusIndicator connected={printAgent.connected} />
            </div>
            <TireStorageFilters
              search={hook.search}
              onSearchChange={hook.setSearch}
              storageStatus={hook.storageStatus}
              onStorageStatusChange={hook.setStorageStatus}
              disabled={!hook.ready || hook.loading}
            />
          </div>
        }
        table={
          <TireStorageTable
            records={hook.records}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            loading={hook.loading}
            onPrintSticker={handleOpenPrint}
          />
        }
      />
      <PrintStickerDialog
        open={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        template="tire_storage"
        seed={selectedRecord ? { tireStorage: buildTireStorageSeed(selectedRecord) } : undefined}
      />
    </>
  );
}

// ── Panel router ───────────────────────────────────────────────

interface InventoryTabPanelsProps {
  activeTab: InventoryTabId;
}

export const InventoryTabPanels = ({ activeTab }: InventoryTabPanelsProps) => {
  switch (activeTab) {
    case "partsStock":
      return <PartsStockSection />;
    case "tireStock":
      return <TireStockSection />;
    case "stockTransfers":
      return <StockTransfersSection />;
    case "locations":
      return <LocationsSection />;
    case "returns":
      return <ReturnsSection />;
    case "cores":
      return <CoresSection />;
    case "tireStorage":
      return <TireStorageSection />;
    default:
      return null;
  }
};
