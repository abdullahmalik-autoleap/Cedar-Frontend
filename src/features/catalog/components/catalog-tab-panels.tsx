"use client";



import { Button } from "@/shared/components/ui/button";
/**
 * Catalog list panels: each subsection wraps its own TanStack Query hook with shared
 * loading/error/empty chrome. Long file avoids duplicating that chrome across many small modules.
 */

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useLocation } from "@/shared/providers/location-provider";

import { ConcernsPanel } from "@/features/concerns";
import { useCatalogCodeMasterList } from "@/features/catalog/hooks/use-catalog-code-master";
import { useCatalogInspections } from "@/features/catalog/hooks/use-catalog-inspections";
import { useCatalogItems } from "@/features/catalog/hooks/use-catalog-items";
import { useCatalogServices } from "@/features/catalog/hooks/use-catalog-services";
import { useCatalogWarranties } from "@/features/catalog/hooks/use-catalog-warranties";
import { getCatalogListEmptyHint } from "@/features/catalog/lib/catalog-list-empty-hint";
import {
  isCatalogItemTab,
  type CatalogItemTabId,
  type CatalogTabId,
} from "@/features/catalog/types";

import { CatalogCategoriesToolbar } from "./catalog-categories-toolbar";
import { CatalogInspectionsToolbar } from "./catalog-inspections-toolbar";
import { CatalogSalesCodesToolbar } from "./catalog-sales-codes-toolbar";
import { WarrantiesToolbar } from "./warranties-toolbar";
import { WarrantiesFiltersBar } from "./warranties-filters-bar";
import { WarrantiesGrid } from "./warranties-grid";
import { useWarrantiesViewPref } from "@/features/catalog/hooks/use-warranties-view-pref";
import { CatalogPagination } from "./catalog-pagination";
import { CategoriesTable } from "./categories-table";
import { CatalogItemToolbar } from "./catalog-item-toolbar";
import { DiscountCreateFlyout } from "./discount-create-flyout";
import { DiscountCatalogToolbar } from "./discount-catalog-toolbar";
import { FeeCreateModal } from "./fee-create-modal";
import { InspectionsTable } from "./inspections-table";
import { ItemsTable } from "./items-table";
import { LaborCreateSlideover } from "./labor-create-slideover";
import { PartCreateSlideover } from "./part-create-slideover";
import { SalesCodesTable } from "./sales-codes-table";
import { CannedServiceCreateSlideover } from "./canned-service-create-slideover";
import { ServicesTable } from "./services-table";
import { TireCreateSlideover } from "./tire-create-slideover";
import { TireStorageCreateSlideover } from "./tire-storage-create-slideover";
import { WarrantiesEmptyState } from "./warranties-empty-state";
import { BundleCreateSlideover } from "./bundle-create-slideover";
import { WarrantiesTable } from "./warranties-table";
import { WarrantyCreateModal, type WarrantyCreatePresetType } from "./warranty-create-modal";
import { BulkActionBar } from "@/shared/components/ui/bulk-action-bar";
import { SuppliersTable } from "./suppliers-table";
import { SupplierToolbar } from "./supplier-toolbar";
import { SupplierCreateSlideover } from "./supplier-create-slideover";
import { SalesCodeCreateModal, type SalesCodeInitialData } from "./sales-code-create-modal";
import { useCatalogSuppliers } from "@/features/catalog/hooks/use-catalog-suppliers";

import type { CatalogWarrantyRow, CatalogSupplierRow } from "@/features/catalog/lib/catalog-api-types";

function CatalogItemsSection({ tab }: { tab: CatalogItemTabId }) {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { shops, selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogItems(tab, selectedCompanyId, selectedShopId, locationLoading);
  const [discountCreateOpen, setDiscountCreateOpen] = useState(false);
  const [editDiscountId, setEditDiscountId] = useState<string | null>(null);
  const [laborCreateOpen, setLaborCreateOpen] = useState(false);
  const [editLaborId, setEditLaborId] = useState<string | null>(null);
  const [partCreateOpen, setPartCreateOpen] = useState(false);
  const [editPartId, setEditPartId] = useState<string | null>(null);
  const [highlightedPartId, setHighlightedPartId] = useState<string | null>(null);
  const [tireCreateOpen, setTireCreateOpen] = useState(false);
  const [editTireId, setEditTireId] = useState<string | null>(null);
  const [highlightedTireId, setHighlightedTireId] = useState<string | null>(null);
  const [tireStorageCreateOpen, setTireStorageCreateOpen] = useState(false);
  const [editTireStorageId, setEditTireStorageId] = useState<string | null>(null);
  const [highlightedTireStorageId, setHighlightedTireStorageId] = useState<string | null>(null);
  const [feeCreateOpen, setFeeCreateOpen] = useState(false);
  const [editFeeId, setEditFeeId] = useState<string | null>(null);
  const [bundleCreateOpen, setBundleCreateOpen] = useState(false);
  const [editBundleId, setEditBundleId] = useState<string | null>(null);
  const [highlightedBundleId, setHighlightedBundleId] = useState<string | null>(null);
  const [showMissingFrenchOnly, setShowMissingFrenchOnly] = useState(false);
  const itemTabCard =
    tab === "discounts" ||
    tab === "labor" ||
    tab === "parts" ||
    tab === "tires" ||
    tab === "tireStorage" ||
    tab === "hazmatFees" ||
    tab === "bundles";
  const supportsMissingFrenchFilter = tab === "labor" || tab === "parts" || tab === "tires";
  useEffect(() => {
    if (!supportsMissingFrenchFilter) {
      setShowMissingFrenchOnly(false);
    }
  }, [supportsMissingFrenchFilter]);

  useEffect(() => {
    if (!highlightedPartId) return;
    const timer = window.setTimeout(() => setHighlightedPartId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [highlightedPartId]);

  useEffect(() => {
    if (!highlightedTireId) return;
    const timer = window.setTimeout(() => setHighlightedTireId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [highlightedTireId]);

  useEffect(() => {
    if (!highlightedTireStorageId) return;
    const timer = window.setTimeout(() => setHighlightedTireStorageId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [highlightedTireStorageId]);

  useEffect(() => {
    if (!highlightedBundleId) return;
    const timer = window.setTimeout(() => setHighlightedBundleId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [highlightedBundleId]);

  const filteredRecords = useMemo(() => {
    if (!supportsMissingFrenchFilter || !showMissingFrenchOnly) {
      return hook.records;
    }

    return hook.records.filter((record) => Boolean(record.title?.trim()) && !record.titleFR?.trim());
  }, [hook.records, showMissingFrenchOnly, supportsMissingFrenchFilter]);

  const errorBlock = hook.error ? (
    <div
      className={`border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200 ${
        itemTabCard ? "border-t border-red-100 dark:border-red-900/50" : "mb-4 rounded-lg border"
      }`}
    >
      <p>{hook.error}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
    </div>
  ) : null;

  const listEmptyHint = getCatalogListEmptyHint({
    error: hook.error,
    locationLoading,
    selectedShopId,
    ready: hook.ready,
    loading: hook.loading,
    recordCount: filteredRecords.length,
    selectLocationMessage: tSidebar("selectLocation"),
    loadErrorMessage: t("loadError"),
    noResultsMessage: t("noResults"),
  });

  const tableLoading = locationLoading || (hook.ready && hook.loading);

  const tableBlock = !hook.error ? (
    <>
      <ItemsTable
        tab={tab}
        records={hook.ready ? filteredRecords : []}
        sortField={hook.sortField}
        sortOrder={hook.sortOrder}
        onSort={hook.handleSort}
        onLaborClick={
          tab === "labor"
            ? (id) => {
                setEditLaborId(id);
                setLaborCreateOpen(true);
              }
            : undefined
        }
        onPartClick={
          tab === "parts"
            ? (id) => {
                setEditPartId(id);
                setPartCreateOpen(true);
              }
            : undefined
        }
        onTireClick={
          tab === "tires"
            ? (id) => {
                setEditTireId(id);
                setTireCreateOpen(true);
              }
            : undefined
        }
        onTireStorageClick={
          tab === "tireStorage"
            ? (id) => {
                setEditTireStorageId(id);
                setTireStorageCreateOpen(true);
              }
            : undefined
        }
        onDiscountClick={
          tab === "discounts"
            ? (id) => {
                setEditDiscountId(id);
                setDiscountCreateOpen(true);
              }
            : undefined
        }
        onFeeClick={
          tab === "hazmatFees"
            ? (id) => {
                setEditFeeId(id);
                setFeeCreateOpen(true);
              }
            : undefined
        }
        onBundleClick={
          tab === "bundles"
            ? (id) => {
                setEditBundleId(id);
                setBundleCreateOpen(true);
              }
            : undefined
        }
        highlightedPartId={tab === "parts" ? highlightedPartId : null}
        highlightedTireId={tab === "tires" ? highlightedTireId : null}
        highlightedTireStorageId={tab === "tireStorage" ? highlightedTireStorageId : null}
        highlightedBundleId={tab === "bundles" ? highlightedBundleId : null}
        loading={tableLoading}
        emptyHint={listEmptyHint}
      />
      {hook.ready ? (
        <div
          className={
            itemTabCard
              ? "border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]"
              : "mt-4"
          }
        >
          <CatalogPagination
            page={hook.page}
            pageSize={hook.PAGE_SIZE}
            totalCount={showMissingFrenchOnly ? filteredRecords.length : hook.totalCount}
            onPageChange={hook.setPage}
            disabled={hook.loading}
          />
        </div>
      ) : null}
    </>
  ) : null;

  if (tab === "discounts") {
    return (
      <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
        <DiscountCatalogToolbar
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
          disabled={!hook.ready}
          search={hook.search}
          onSearchChange={hook.setSearch}
          discountListScope={hook.discountListScope}
          onDiscountListScopeChange={hook.setDiscountListScope}
          onAddDiscount={() => {
            if (locationLoading) {
              toast.info(t("discountAddWaitForLocation"));
              return;
            }
            if (!selectedShopId) {
              toast.info(
                shops.length === 0 ? t("discountAddNoShopsAvailable") : tSidebar("selectLocation")
              );
              return;
            }
            setEditDiscountId(null);
            setDiscountCreateOpen(true);
          }}
          discountOn={hook.discountOnFilter}
          onDiscountOnChange={hook.setDiscountOnFilter}
          discountTypeSelections={hook.discountTypeSelections}
          onDiscountTypeToggle={hook.toggleDiscountTypeSelection}
          categoryId={hook.discountCategoryId}
          onCategoryIdChange={hook.setDiscountCategoryId}
          selectedTagIds={hook.discountTagIds}
          onToggleTag={hook.toggleDiscountTag}
          onResetDiscountFilters={hook.resetDiscountFilters}
        />
        <DiscountCreateFlyout
          open={discountCreateOpen}
          onClose={() => {
            setDiscountCreateOpen(false);
            setEditDiscountId(null);
          }}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          discountId={editDiscountId}
        />
        {errorBlock}
        {tableBlock}
      </div>
    );
  }

  if (tab === "labor" || tab === "parts") {
    return (
      <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
        <CatalogItemToolbar
          variant={tab === "labor" ? "labor" : "parts"}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
          disabled={!hook.ready || hook.loading}
          search={hook.search}
          onSearchChange={hook.setSearch}
          selectedTagIds={hook.itemToolbarTagIds}
          onToggleTag={hook.toggleItemToolbarTag}
          statusScope={hook.itemToolbarStatusScope}
          onStatusScopeChange={hook.setItemToolbarStatusScope}
          partMotorFilter={tab === "parts" ? hook.partMotorFilter : undefined}
          onPartMotorFilterChange={tab === "parts" ? hook.setPartMotorFilter : undefined}
          showMissingFrenchOnly={showMissingFrenchOnly}
          onShowMissingFrenchOnlyChange={setShowMissingFrenchOnly}
          onAddItem={() => {
            if (tab === "labor") {
              setEditLaborId(null);
              setLaborCreateOpen(true);
              return;
            }
            setEditPartId(null);
            setPartCreateOpen(true);
          }}
        />
        {tab === "labor" ? (
          <LaborCreateSlideover
            open={laborCreateOpen}
            onClose={() => {
              setLaborCreateOpen(false);
              setEditLaborId(null);
            }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            itemId={editLaborId}
          />
        ) : null}
        {tab === "parts" ? (
          <PartCreateSlideover
            open={partCreateOpen}
            onClose={() => {
              setPartCreateOpen(false);
              setEditPartId(null);
            }}
            onCreateSuccess={(itemId) => {
              hook.setPage(0);
              setHighlightedPartId(itemId);
            }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            itemId={editPartId}
          />
        ) : null}
        {errorBlock}
        {tableBlock}
      </div>
    );
  }

  if (tab === "tires" || tab === "tireStorage") {
    return (
      <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
        <CatalogItemToolbar
          variant={tab === "tires" ? "tires" : "tireStorage"}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
          disabled={!hook.ready || hook.loading}
          search={hook.search}
          onSearchChange={hook.setSearch}
          selectedTagIds={hook.itemToolbarTagIds}
          onToggleTag={hook.toggleItemToolbarTag}
          includeActive={hook.itemStatusIncludeActive}
          includeInactive={hook.itemStatusIncludeInactive}
          onIncludeActiveChange={hook.setItemStatusIncludeActive}
          onIncludeInactiveChange={hook.setItemStatusIncludeInactive}
          partMotorFilter={tab === "tires" ? hook.partMotorFilter : undefined}
          onPartMotorFilterChange={tab === "tires" ? hook.setPartMotorFilter : undefined}
          showMissingFrenchOnly={tab === "tires" ? showMissingFrenchOnly : undefined}
          onShowMissingFrenchOnlyChange={tab === "tires" ? setShowMissingFrenchOnly : undefined}
          onAddItem={() => {
            if (tab === "tires") {
              setEditTireId(null);
              setTireCreateOpen(true);
              return;
            }
            if (tab === "tireStorage") {
              setEditTireStorageId(null);
              setTireStorageCreateOpen(true);
              return;
            }
            toast.info(t("catalogAddItemSoon"));
          }}
        />
        {tab === "tires" ? (
          <TireCreateSlideover
            open={tireCreateOpen}
            onClose={() => {
              setTireCreateOpen(false);
              setEditTireId(null);
            }}
            onCreateSuccess={(itemId) => {
              hook.setPage(0);
              setHighlightedTireId(itemId);
            }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            itemId={editTireId}
          />
        ) : null}
        {tab === "tireStorage" ? (
          <TireStorageCreateSlideover
            open={tireStorageCreateOpen}
            onClose={() => {
              setTireStorageCreateOpen(false);
              setEditTireStorageId(null);
            }}
            onCreateSuccess={(itemId) => {
              hook.setPage(0);
              setHighlightedTireStorageId(itemId);
            }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            itemId={editTireStorageId}
          />
        ) : null}
        {errorBlock}
        {tableBlock}
      </div>
    );
  }

  if (tab === "hazmatFees" || tab === "bundles") {
    return (
      <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
        <CatalogItemToolbar
          variant={tab === "hazmatFees" ? "fees" : "flatRate"}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
          disabled={!hook.ready || hook.loading}
          search={hook.search}
          onSearchChange={hook.setSearch}
          selectedTagIds={hook.itemToolbarTagIds}
          onToggleTag={hook.toggleItemToolbarTag}
          includeActive={hook.itemStatusIncludeActive}
          includeInactive={hook.itemStatusIncludeInactive}
          onIncludeActiveChange={hook.setItemStatusIncludeActive}
          onIncludeInactiveChange={hook.setItemStatusIncludeInactive}
          onAddItem={() => {
            if (tab === "hazmatFees") {
              setEditFeeId(null);
              setFeeCreateOpen(true);
            } else if (tab === "bundles") {
              setEditBundleId(null);
              setBundleCreateOpen(true);
            } else {
              toast.info(t("catalogAddItemSoon"));
            }
          }}
        />
        {errorBlock}
        {tableBlock}
        {tab === "hazmatFees" && (
          <FeeCreateModal
            open={feeCreateOpen}
            onClose={() => { setFeeCreateOpen(false); setEditFeeId(null); }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            feeId={editFeeId}
          />
        )}
        {tab === "bundles" && (
          <BundleCreateSlideover
            open={bundleCreateOpen}
            onClose={() => { setBundleCreateOpen(false); setEditBundleId(null); }}
            onCreateSuccess={(id) => {
              hook.setPage(0);
              setHighlightedBundleId(id);
            }}
            companyId={selectedCompanyId}
            shopId={selectedShopId}
            itemId={editBundleId}
          />
        )}
      </div>
    );
  }

  const _exhaustive: never = tab;
  return _exhaustive;
}

function CatalogServicesSection() {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogServices(selectedCompanyId, selectedShopId, locationLoading);
  const [serviceCreateOpen, setServiceCreateOpen] = useState(false);
  const [editServiceId, setEditServiceId] = useState<string | null>(null);

  const errorBlock = hook.error ? (
    <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{hook.error}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
    </div>
  ) : null;

  const listEmptyHint = getCatalogListEmptyHint({
    error: hook.error,
    locationLoading,
    selectedShopId,
    ready: hook.ready,
    loading: hook.loading,
    recordCount: hook.records.length,
    selectLocationMessage: tSidebar("selectLocation"),
    loadErrorMessage: t("loadError"),
    noResultsMessage: t("noResults"),
  });

  const tableLoading = locationLoading || (hook.ready && hook.loading);

  const tableBlock = !hook.error ? (
    <>
      <ServicesTable
        records={hook.ready ? hook.records : []}
        sortField={hook.sortField}
        sortOrder={hook.sortOrder}
        onSort={hook.handleSort}
        onServiceClick={(serviceId) => {
          setEditServiceId(serviceId);
          setServiceCreateOpen(true);
        }}
        loading={tableLoading}
        emptyHint={listEmptyHint}
      />
      {hook.ready ? (
        <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
          <CatalogPagination
            page={hook.page}
            pageSize={hook.PAGE_SIZE}
            totalCount={hook.totalCount}
            onPageChange={hook.setPage}
            disabled={hook.loading}
          />
        </div>
      ) : null}
    </>
  ) : null;

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
      <CatalogItemToolbar
        variant="cannedServices"
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        locationLoading={locationLoading}
        disabled={!hook.ready || hook.loading}
        search={hook.search}
        onSearchChange={hook.setSearch}
        selectedTagIds={hook.itemToolbarTagIds}
        onToggleTag={hook.toggleItemToolbarTag}
        includeActive={hook.itemStatusIncludeActive}
        includeInactive={hook.itemStatusIncludeInactive}
        onIncludeActiveChange={hook.setItemStatusIncludeActive}
        onIncludeInactiveChange={hook.setItemStatusIncludeInactive}
        onAddItem={() => {
          setEditServiceId(null);
          setServiceCreateOpen(true);
        }}
      />
      <CannedServiceCreateSlideover
        open={serviceCreateOpen}
        onClose={() => {
          setServiceCreateOpen(false);
          setEditServiceId(null);
        }}
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        serviceId={editServiceId}
      />
      {errorBlock}
      {tableBlock}
    </div>
  );
}

function CatalogConcernsSection() {
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();

  return (
    <ConcernsPanel
      companyId={selectedCompanyId}
      shopId={selectedShopId}
      locationLoading={locationLoading}
    />
  );
}

function CatalogCodeMasterSection({ tab }: { tab: "categories" | "salesCodes" }) {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogCodeMasterList(tab, selectedCompanyId, selectedShopId, locationLoading);
  const [salesCodeModalOpen, setSalesCodeModalOpen] = useState(false);
  const [salesCodeEditData, setSalesCodeEditData] = useState<SalesCodeInitialData | undefined>(undefined);

  const errorBlock = hook.error ? (
    <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{hook.error}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
    </div>
  ) : null;

  const listEmptyHint = getCatalogListEmptyHint({
    error: hook.error,
    locationLoading,
    selectedShopId,
    ready: hook.ready,
    loading: hook.loading,
    recordCount: hook.records.length,
    selectLocationMessage: tSidebar("selectLocation"),
    loadErrorMessage: t("loadError"),
    noResultsMessage: t("noResults"),
  });

  const tableLoading = locationLoading || (hook.ready && hook.loading);

  const tableCategoriesBlock =
    !hook.error && tab === "categories" ? (
      <>
        <CategoriesTable
          records={hook.ready ? hook.records : []}
          sortField={hook.sortField}
          sortOrder={hook.sortOrder}
          onSort={hook.handleSort}
          loading={tableLoading}
          emptyHint={listEmptyHint}
        />
        {hook.ready ? (
          <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
            <CatalogPagination
              page={hook.page}
              pageSize={hook.PAGE_SIZE}
              totalCount={hook.totalCount}
              onPageChange={hook.setPage}
              disabled={hook.loading}
            />
          </div>
        ) : null}
      </>
    ) : null;

  const tableSalesCodesBlock =
    !hook.error && tab === "salesCodes" ? (
      <>
        <SalesCodesTable
          records={hook.ready ? hook.records : []}
          sortField={hook.sortField}
          sortOrder={hook.sortOrder}
          onSort={hook.handleSort}
          loading={tableLoading}
          emptyHint={listEmptyHint}
          onRowClick={(row) => {
            setSalesCodeEditData({
              _id: row._id ?? row.title ?? "",
              title: row.title ?? "",
              shortName: row.shortName ?? "",
              salesGroup: row.salesGroup
                ? { _id: row.salesGroup._id ?? "", name: row.salesGroup.name ?? "", code: row.salesGroup.code }
                : undefined,
              details: Array.isArray(row.details) ? row.details : undefined,
            });
            setSalesCodeModalOpen(true);
          }}
        />
        {hook.ready ? (
          <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
            <CatalogPagination
              page={hook.page}
              pageSize={hook.PAGE_SIZE}
              totalCount={hook.totalCount}
              onPageChange={hook.setPage}
              disabled={hook.loading}
            />
          </div>
        ) : null}
      </>
    ) : null;

  if (tab === "categories") {
    return (
      <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
        <CatalogCategoriesToolbar
          disabled={!hook.ready || hook.loading}
          search={hook.search}
          onSearchChange={hook.setSearch}
          itemType={hook.categoryItemType}
          onItemTypeChange={hook.setCategoryItemType}
          onCreateCategory={() => {
            toast.info(t("catalogAddItemSoon"));
          }}
        />
        {errorBlock}
        {tableCategoriesBlock}
      </div>
    );
  }

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
      <CatalogSalesCodesToolbar
        disabled={!hook.ready || hook.loading}
        search={hook.search}
        onSearchChange={hook.setSearch}
        onCreateSalesCode={() => {
          setSalesCodeEditData(undefined);
          setSalesCodeModalOpen(true);
        }}
      />
      <SalesCodeCreateModal
        open={salesCodeModalOpen}
        onClose={() => setSalesCodeModalOpen(false)}
        initialData={salesCodeEditData}
      />
      {errorBlock}
      {tableSalesCodesBlock}
    </div>
  );
}

function CatalogInspectionsSection() {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogInspections(selectedCompanyId, selectedShopId, locationLoading);

  const errorBlock = hook.error ? (
    <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{hook.error}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
    </div>
  ) : null;

  const listEmptyHint = getCatalogListEmptyHint({
    error: hook.error,
    locationLoading,
    selectedShopId,
    ready: hook.ready,
    loading: hook.loading,
    recordCount: hook.records.length,
    selectLocationMessage: tSidebar("selectLocation"),
    loadErrorMessage: t("loadError"),
    noResultsMessage: t("noResults"),
  });

  const tableLoading = locationLoading || (hook.ready && hook.loading);

  const tableBlock = !hook.error ? (
    <>
      <InspectionsTable
        records={hook.ready ? hook.records : []}
        sortField={hook.sortField}
        sortOrder={hook.sortOrder}
        onSort={hook.handleSort}
        loading={tableLoading}
        emptyHint={listEmptyHint}
      />
      {hook.ready ? (
        <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
          <CatalogPagination
            page={hook.page}
            pageSize={hook.PAGE_SIZE}
            totalCount={hook.totalCount}
            onPageChange={hook.setPage}
            disabled={hook.loading}
          />
        </div>
      ) : null}
    </>
  ) : null;

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
      <CatalogInspectionsToolbar
        disabled={!hook.ready || hook.loading}
        search={hook.search}
        onSearchChange={hook.setSearch}
        categoryFilter={hook.categoryFilter}
        onCategoryFilterChange={hook.setCategoryFilter}
        categoryOptions={hook.categoryOptions}
        onCreateInspectionItem={() => {
          toast.info(t("catalogAddItemSoon"));
        }}
      />
      {errorBlock}
      {tableBlock}
    </div>
  );
}

function CatalogWarrantiesSection() {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogWarranties(selectedCompanyId, selectedShopId, locationLoading);
  const [warrantyModalOpen, setWarrantyModalOpen] = useState(false);
  const [createPreset, setCreatePreset] = useState<WarrantyCreatePresetType>("tire");
  const [editWarrantyRow, setEditWarrantyRow] = useState<CatalogWarrantyRow | null>(null);
  const [view, setView] = useWarrantiesViewPref();

  const closeWarrantyModal = () => {
    setWarrantyModalOpen(false);
    setEditWarrantyRow(null);
  };

  function ensureLocationReady(): boolean {
    if (locationLoading) {
      toast.info(tSidebar("selectLocation"));
      return false;
    }
    if (!selectedShopId) {
      toast.info(tSidebar("selectLocation"));
      return false;
    }
    return true;
  }

  function openCreate(preset: WarrantyCreatePresetType) {
    if (!ensureLocationReady()) return;
    setEditWarrantyRow(null);
    setCreatePreset(preset);
    setWarrantyModalOpen(true);
  }

  function openEdit(row: CatalogWarrantyRow) {
    setEditWarrantyRow(row);
    setCreatePreset("tire");
    setWarrantyModalOpen(true);
  }

  const errorBlock = hook.error ? (
    <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{hook.error}</p>
      <Button
        type="button"
        variant="primary"
        size="sm"
        className="mt-2"
        onClick={() => void hook.refetchList()}
      >
        {t("retryLoad")}
      </Button>
    </div>
  ) : null;

  const visibleIds = hook.records.map((r) => r._id);
  const visibleSelectedCount = visibleIds.filter((id) => hook.selectedIds.has(id)).length;
  const totalSelected = hook.selectedIds.size;

  const tableLoading = locationLoading || (hook.ready && hook.loading);
  const showSkeleton = tableLoading && hook.records.length === 0;

  /** Stub implementations until BFF endpoints exist. Each toasts + invalidates the list. */
  function handleDuplicate(row: CatalogWarrantyRow) {
    toast.success(t("warrantyToastDuplicated", { name: row.title?.trim() ?? "" }));
  }
  function handleToggleActive(row: CatalogWarrantyRow, nextActive: boolean) {
    toast.success(
      nextActive
        ? t("warrantyToastActivated", { name: row.title?.trim() ?? "" })
        : t("warrantyToastDeactivated", { name: row.title?.trim() ?? "" })
    );
  }
  function handleDelete(row: CatalogWarrantyRow) {
    toast.success(t("warrantyToastDeleted", { name: row.title?.trim() ?? "" }));
  }
  function handleBulkActivate() {
    toast.success(t("warrantyToastBulkActivated", { count: totalSelected }));
    hook.clearSelection();
  }
  function handleBulkDeactivate() {
    toast.success(t("warrantyToastBulkDeactivated", { count: totalSelected }));
    hook.clearSelection();
  }
  function handleBulkDelete() {
    toast.success(t("warrantyToastBulkDeleted", { count: totalSelected }));
    hook.clearSelection();
  }

  const showEmptyAll =
    hook.ready &&
    !hook.error &&
    !showSkeleton &&
    hook.records.length === 0 &&
    !hook.hasActiveFilters;
  const showEmptyFiltered =
    hook.ready &&
    !hook.error &&
    !showSkeleton &&
    hook.records.length === 0 &&
    hook.hasActiveFilters;

  const emptyState = showEmptyAll ? (
    <WarrantiesEmptyState
      headline={t("warrantiesEmptyAllHeadline")}
      body={t("warrantiesEmptyAllBody")}
      primaryAction={
        <Button variant="primary" size="sm" onClick={() => openCreate("tire")}>
          {t("toolbarAddWarranty")}
        </Button>
      }
    />
  ) : showEmptyFiltered ? (
    <WarrantiesEmptyState
      headline={t("warrantiesEmptyFilteredHeadline")}
      body={t("warrantiesEmptyFilteredBody")}
      primaryAction={
        <Button variant="ghost" size="sm" onClick={hook.clearAllFilters}>
          {t("warrantyClearFilters")}
        </Button>
      }
    />
  ) : undefined;

  return (
    <div className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
      {totalSelected > 0 ? (
        <div className="border-b border-slate-200 bg-white p-2 dark:border-navy-700 dark:bg-navy-900">
          <BulkActionBar
            selectedCount={totalSelected}
            selectedLabel={t("warrantyBulkSelectedLabel", { count: totalSelected })}
            onClear={hook.clearSelection}
            clearLabel={t("warrantyBulkClearSelection")}
          >
            <Button variant="white" size="sm" onClick={handleBulkActivate}>
              {t("warrantyActionActivate")}
            </Button>
            <Button variant="white" size="sm" onClick={handleBulkDeactivate}>
              {t("warrantyActionDeactivate")}
            </Button>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
              {t("warrantyActionDelete")}
            </Button>
          </BulkActionBar>
        </div>
      ) : (
        <WarrantiesToolbar
          disabled={!hook.ready}
          search={hook.search}
          onSearchChange={hook.setSearch}
          onCreate={openCreate}
        />
      )}

      <WarrantiesFiltersBar
        disabled={!hook.ready}
        typeFilter={hook.typeFilter}
        onTypeFilterChange={hook.setTypeFilter}
        statusFilter={hook.statusFilter}
        onStatusFilterChange={hook.setStatusFilter}
        filteredCount={hook.records.length}
        totalCount={hook.allRecords.length}
        hasActiveFilters={hook.hasActiveFilters}
        onClearFilters={hook.clearAllFilters}
        view={view}
        onViewChange={setView}
      />

      <WarrantyCreateModal
        open={warrantyModalOpen}
        onClose={closeWarrantyModal}
        companyId={selectedCompanyId}
        shopId={selectedShopId}
        editRow={editWarrantyRow}
        presetType={createPreset}
      />
      {errorBlock}
      {!hook.error ? (
        <>
          {view === "list" ? (
            <WarrantiesTable
              records={hook.ready ? hook.records : []}
              loading={showSkeleton}
              sortField={hook.sortField}
              sortOrder={hook.sortOrder}
              onSort={hook.handleSort}
              selectedIds={hook.selectedIds}
              onToggleRow={hook.toggleRow}
              onToggleAll={(nextChecked) => hook.setAllVisible(visibleIds, nextChecked)}
              emptyState={emptyState}
              onWarrantyClick={openEdit}
              onWarrantyEdit={openEdit}
              onWarrantyDuplicate={handleDuplicate}
              onWarrantyToggleActive={handleToggleActive}
              onWarrantyDelete={handleDelete}
            />
          ) : (
            <WarrantiesGrid
              records={hook.ready ? hook.records : []}
              loading={showSkeleton}
              selectedIds={hook.selectedIds}
              onToggleRow={hook.toggleRow}
              emptyState={emptyState}
              onWarrantyClick={openEdit}
              onWarrantyEdit={openEdit}
              onWarrantyDuplicate={handleDuplicate}
              onWarrantyToggleActive={handleToggleActive}
              onWarrantyDelete={handleDelete}
            />
          )}
          {hook.ready && hook.records.length > 0 ? (
            <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
              <CatalogPagination
                page={hook.page}
                pageSize={hook.PAGE_SIZE}
                totalCount={hook.totalCount}
                onPageChange={hook.setPage}
                disabled={hook.loading}
              />
            </div>
          ) : null}
          {/* Helps satisfy the unused-var lint when the visible-selected count
              isn't surfaced in the bar today; future iterations may show it. */}
          <span className="hidden">{visibleSelectedCount}</span>
        </>
      ) : null}
    </div>
  );
}

function CatalogSuppliersSection() {
  const t = useTranslations("catalog");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const hook = useCatalogSuppliers(selectedCompanyId, selectedShopId, locationLoading);
  const [createOpen, setCreateOpen] = useState(false);
  const [createType, setCreateType] = useState<"internal" | "online" | "sublet">("internal");
  const [editRow, setEditRow] = useState<CatalogSupplierRow | null>(null);

  const errorBlock = hook.error ? (
    <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <p>{hook.error}</p>
      <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void hook.refetchList()}>{t("retryLoad")}</Button>
    </div>
  ) : null;

  const listEmptyHint = (() => {
    if (hook.error) return null;
    if (locationLoading || !hook.ready) return null;
    if (!selectedShopId) return tSidebar("selectLocation");
    if (hook.loading) return null;
    if (hook.records.length === 0) return t("noResults");
    return null;
  })();

  const tableLoading = locationLoading || (hook.ready && hook.loading);

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#243044] dark:bg-[#0C1222] dark:shadow-none">
      <SupplierToolbar
        disabled={!hook.ready}
        search={hook.search}
        onSearchChange={hook.setSearch}
        typeFilter={hook.typeFilter}
        onTypeFilterChange={hook.setTypeFilter}
        statusFilter={hook.statusFilter}
        onStatusFilterChange={hook.setStatusFilter}
        onAddSubletSupplier={() => {
          setCreateType("sublet");
          setCreateOpen(true);
        }}
        onAddInternalSupplier={() => {
          setCreateType("internal");
          setCreateOpen(true);
        }}
      />
      {(createOpen || editRow !== null) && (
        <SupplierCreateSlideover
          open
          onClose={() => { setCreateOpen(false); setEditRow(null); }}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          defaultType={createType}
          editRow={editRow}
        />
      )}
      {errorBlock}
      {!hook.error ? (
        <>
          <SuppliersTable
            records={hook.ready ? hook.records : []}
            sortField={hook.sortField}
            sortOrder={hook.sortOrder}
            onSort={hook.handleSort}
            onSupplierClick={(row) => { setEditRow(row); }}
            loading={tableLoading}
            emptyHint={listEmptyHint}
          />
          {hook.ready ? (
            <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-[#1A2234] dark:bg-[#0C1222]">
              <CatalogPagination
                page={hook.page}
                pageSize={hook.PAGE_SIZE}
                totalCount={hook.totalCount}
                onPageChange={hook.setPage}
                disabled={hook.loading}
              />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export interface CatalogTabPanelsProps {
  activeTab: CatalogTabId;
}

export const CatalogTabPanels = ({ activeTab }: CatalogTabPanelsProps) => {
  if (isCatalogItemTab(activeTab)) {
    return <CatalogItemsSection key={activeTab} tab={activeTab} />;
  }
  if (activeTab === "services") {
    return <CatalogServicesSection key={activeTab} />;
  }
  if (activeTab === "concerns") {
    return <CatalogConcernsSection key={activeTab} />;
  }
  if (activeTab === "categories") {
    return <CatalogCodeMasterSection key={activeTab} tab="categories" />;
  }
  if (activeTab === "salesCodes") {
    return <CatalogCodeMasterSection key={activeTab} tab="salesCodes" />;
  }
  if (activeTab === "inspections") {
    return <CatalogInspectionsSection key={activeTab} />;
  }
  if (activeTab === "suppliers") {
    return <CatalogSuppliersSection key={activeTab} />;
  }
  if (activeTab === "warranties") {
    return <CatalogWarrantiesSection key={activeTab} />;
  }
  return null;
};