"use client";



import { Button } from "@/shared/components/ui/button";
import { useState } from "react";
import { format } from "date-fns";
import { Download } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";

import {
  escapeCsvCell,
  formatMoneyExport,
  formatShortDateExport,
  recentInvoiceAmount,
  recentInvoiceDate,
} from "@/features/customers/lib/formatters";
import { useCustomersList } from "@/features/customers/hooks/use-customers";
import { useLocation } from "@/shared/providers/location-provider";

import { CustomerPagination } from "./customer-pagination";
import { CustomerTable } from "./customer-table";
import { CustomerToolbar } from "./customer-toolbar";
import { CreateCustomerSlideover } from "./create-customer-slideover";

export function CustomersListScreen() {
  const t = useTranslations("customers");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const locale = useLocale();
  const [createCustomerOpen, setCreateCustomerOpen] = useState(false);
  const {
    selectedShopId,
    selectedCompanyId,
    loading: locationLoading,
  } = useLocation();

  const {
    PAGE_SIZE,
    search,
    setSearch,
    statusScope,
    setStatusScope,
    fleetOnly,
    setFleetOnly,
    page,
    setPage,
    sortField,
    sortOrder,
    selectedTagIds,
    setSelectedTagIds,
    lastInvoiceStart,
    setLastInvoiceStart,
    lastInvoiceEnd,
    setLastInvoiceEnd,
    availableTags,
    tagsLoading,
    customers,
    companyName,
    totalCount,
    loading,
    error,
    refetchList,
    handleSort,
    ready,
  } = useCustomersList(selectedCompanyId, selectedShopId, locationLoading);

  function exportCsv() {
    if (customers.length === 0) return;

    const headers = [
      t("columnName"),
      t("exportColumnCompany"),
      t("columnContact"),
      t("exportColumnPhone"),
      t("exportColumnEmail"),
      t("columnVehicles"),
      t("columnTags"),
      t("columnLastInvoice"),
      t("exportColumnLastInvoiceAmount"),
      t("columnTotalSales"),
      t("columnBalance"),
      t("columnRoCount"),
      t("exportColumnDeferred"),
      t("exportColumnFleet"),
      t("exportColumnEmailOptOut"),
      t("exportColumnPhoneOptOut"),
    ];

    const rows = customers.map((c) => {
      const primaryVehicle = c.vehicles?.[0];
      const vehicleLabel =
        primaryVehicle?.name ||
        primaryVehicle?.vehicleName ||
        c.vehicleSort?.trim() ||
        "";
      const extraVehicles =
        (c.vehicleCount ?? c.vehicles?.length ?? 0) > 1
          ? (c.vehicleCount ?? c.vehicles?.length ?? 0) - 1
          : 0;
      const vehicleCell =
        vehicleLabel + (extraVehicles > 0 ? ` (+${extraVehicles})` : "");

      const tagNames =
        c.tags
          ?.map((tag) => (typeof tag.name === "string" ? tag.name : ""))
          .filter(Boolean)
          .join("; ") ?? "";

      const invDate = recentInvoiceDate(c.recentInvoice) ?? c.lastInvoiceDate ?? "";
      const invAmt = recentInvoiceAmount(c.recentInvoice);

      const emailOpt =
        (c.emailPreference?.unsubscribed ?? 0) > 0 ? t("yes") : t("no");
      const phoneOpt =
        (c.phonePreference?.unsubscribed ?? 0) > 0 ? t("yes") : t("no");

      return [
        c.fullName || c.fullNameQBO || "",
        c.companyName ?? "",
        [c.phone, c.email].filter(Boolean).join(" / "),
        c.phone ?? "",
        c.email ?? "",
        vehicleCell,
        tagNames,
        formatShortDateExport(invDate),
        invAmt != null ? formatMoneyExport(invAmt, locale) : "",
        formatMoneyExport(c.totalSales, locale),
        formatMoneyExport(c.outstandingBalance, locale),
        String(c.roCount ?? 0),
        String(c.deferredServiceCount ?? 0),
        c.isFleetCustomer ? t("yes") : t("no"),
        emailOpt,
        phoneOpt,
      ].map((cell) => escapeCsvCell(cell));
    });

    const csvLines = [
      headers.map((h) => escapeCsvCell(h)).join(","),
      ...rows.map((r) => r.join(",")),
    ];
    const csv = "\uFEFF" + csvLines.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950"
      data-testid="customers-list-screen"
    >
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("title")}</h1>
            {companyName ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t("companyLabel", { name: companyName })}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!loading && totalCount > 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {t("totalCount", { count: totalCount })}
              </p>
            ) : null}
            <button
              type="button"
              onClick={exportCsv}
              disabled={!ready || loading || customers.length === 0}
              title={t("exportTooltip")}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              {t("exportCsv")}
            </button>
          </div>
        </header>

        <div className="mb-4 rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:shadow-none">
          <CustomerToolbar
            search={search}
            onSearchChange={setSearch}
            statusScope={statusScope}
            onStatusScopeChange={setStatusScope}
            fleetOnly={fleetOnly}
            onFleetOnlyChange={setFleetOnly}
            disabled={!ready || loading}
            availableTags={availableTags}
            tagsLoading={tagsLoading}
            selectedTagIds={selectedTagIds}
            onSelectedTagIdsChange={setSelectedTagIds}
            lastInvoiceStart={lastInvoiceStart}
            lastInvoiceEnd={lastInvoiceEnd}
            onLastInvoiceStartChange={setLastInvoiceStart}
            onLastInvoiceEndChange={setLastInvoiceEnd}
            onAddCustomer={() => setCreateCustomerOpen(true)}
          />
          {error ? (
            <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              <p>{error}</p>
              <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void refetchList()}>{t("retryLoad")}</Button>
            </div>
          ) : null}
          {!ready ? (
            <p className="px-4 py-5 text-sm text-gray-500 dark:text-gray-400">
              {locationLoading
                ? tCommon("loading")
                : !selectedShopId
                  ? tSidebar("selectLocation")
                  : t("loadError")}
            </p>
          ) : !loading && customers.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("noCustomers")}
            </p>
          ) : (
            <CustomerTable
              customers={customers}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              locale={locale}
              loading={loading}
            />
          )}
          {ready && !error && (loading || customers.length > 0) ? (
            <div className="border-t border-gray-100 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
              <CustomerPagination
                page={page}
                pageSize={PAGE_SIZE}
                totalCount={totalCount}
                onPageChange={setPage}
                disabled={loading}
              />
            </div>
          ) : null}
        </div>
      </div>
      {createCustomerOpen ? (
        <CreateCustomerSlideover
          onClose={() => setCreateCustomerOpen(false)}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
        />
      ) : null}
    </div>
  );
}
