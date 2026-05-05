"use client";

import { useParams } from "next/navigation";
import { Car, ClipboardList, Receipt, Wallet, Wrench } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  useCustomerDetail,
  type CustomerDetailTabId,
} from "@/features/customers/hooks/use-customer-detail";
import { CreateVehicleSlideover } from "@/features/vehicles/components/create-vehicle-slideover";
import { formatMoney } from "@/features/customers/lib/formatters";
import { toCustomerSummaryViewModel } from "@/features/customers/view-models/customer-summary-view-model";
import { EntityDetailShell } from "@/shared/components/layout/entity-detail-shell";
import { SectionState } from "@/shared/components/ui/section-state";
import { useLocation } from "@/shared/providers/location-provider";

import { CustomerAppointments } from "./customer-appointments";
import { CustomerHistory } from "./customer-history";
import { CustomerOverview } from "./customer-overview";
import { CustomerVehicles } from "./customer-vehicles";

function getShopStateDefaults(shop: unknown): {
  defaultRegistrationStateCode: string | null;
  defaultRegistrationState: string | null;
} {
  if (!shop || typeof shop !== "object") {
    return { defaultRegistrationStateCode: null, defaultRegistrationState: null };
  }

  const record = shop as Record<string, unknown>;
  const address =
    (record.address as Record<string, unknown> | undefined) ??
    (record.businessAddress as Record<string, unknown> | undefined);
  const stateCode =
    (typeof record.stateCode === "string" && record.stateCode) ||
    (typeof address?.stateCode === "string" && address.stateCode) ||
    null;
  const state =
    (typeof record.state === "string" && record.state) ||
    (typeof address?.state === "string" && address.state) ||
    null;

  return {
    defaultRegistrationStateCode: stateCode,
    defaultRegistrationState: state,
  };
}

export function CustomerDetailScreen() {
  const params = useParams();
  const customerId = typeof params.id === "string" ? params.id : "";
  const t = useTranslations("customerDetail");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const locale = useLocale();
  const {
    shops,
    selectedShopId,
    selectedCompanyId,
    loading: locationLoading,
  } = useLocation();
  const selectedShop = useMemo(
    () => shops.find((shop) => shop._id === selectedShopId) ?? null,
    [selectedShopId, shops]
  );
  const { defaultRegistrationStateCode, defaultRegistrationState } = useMemo(
    () => getShopStateDefaults(selectedShop),
    [selectedShop]
  );

  const [activeTab, setActiveTab] = useState<CustomerDetailTabId>("overview");
  const [createVehicleOpen, setCreateVehicleOpen] = useState(false);

  const {
    customer,
    contacts,
    vehicleTotal,
    deferredCount,
    mainLoading,
    mainError,
    refetchMain,
    vehicles,
    vehiclesLoading,
    vehiclesError,
    refetchVehicles,
    estimates,
    creditMemos,
    historyLoading,
    historyError,
    refetchHistory,
    appointments,
    appointmentsLoading,
    appointmentsError,
    refetchAppointments,
  } = useCustomerDetail(
    customerId,
    activeTab,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  if (!customerId) {
    return (
      <div className="p-6 font-sans text-sm text-gray-600 dark:text-gray-400">{t("loadError")}</div>
    );
  }

  if (locationLoading) {
    return (
      <div className="p-6 font-sans text-sm text-gray-600 dark:text-gray-400">{tCommon("loading")}</div>
    );
  }

  if (!selectedShopId) {
    return (
      <div className="p-6 font-sans text-sm text-gray-600 dark:text-gray-400">
        {tSidebar("selectLocation")}
      </div>
    );
  }

  if (mainLoading || (mainError && !customer)) {
    return (
      <SectionState
        loading={mainLoading && !customer}
        error={mainError && !customer ? mainError : null}
        onRetry={() => void refetchMain()}
        loadingLabel={tCommon("loading")}
        retryLabel={t("retry")}
      >
        <div />
      </SectionState>
    );
  }

  if (!customer) {
    return null;
  }

  const summaryVm = toCustomerSummaryViewModel({
    customer,
    vehicleCount: vehicleTotal,
    deferredServiceCount: deferredCount,
  });

  const balanceHighlight = summaryVm.balance != null && summaryVm.balance > 0 ? "amber" : "default";

  const stats = [
    {
      label: t("statTotalSales"),
      value: formatMoney(summaryVm.totalSales ?? undefined, locale),
      icon: Receipt,
      highlight: "default" as const,
    },
    {
      label: t("statBalance"),
      value: formatMoney(summaryVm.balance ?? undefined, locale),
      icon: Wallet,
      highlight: balanceHighlight === "amber" ? ("amber" as const) : ("default" as const),
    },
    {
      label: t("statRepairOrders"),
      value: summaryVm.repairOrderCount != null ? String(summaryVm.repairOrderCount) : "—",
      icon: Wrench,
    },
    {
      label: t("statVehicles"),
      value: vehicleTotal != null ? String(vehicleTotal) : "—",
      icon: Car,
    },
    {
      label: t("statDeferred"),
      value: String(deferredCount),
      icon: ClipboardList,
    },
  ];

  const tabItems = [
    { id: "overview", label: t("tabOverview") },
    {
      id: "vehicles",
      label: t("tabVehicles"),
      count: vehicleTotal ?? undefined,
    },
    {
      id: "history",
      label: t("tabHistory"),
      count:
        estimates.length > 0 || (creditMemos?.records?.length ?? 0) > 0
          ? estimates.length + (creditMemos?.records?.length ?? 0)
          : undefined,
    },
    {
      id: "appointments",
      label: t("tabAppointments"),
      count: appointments.length > 0 ? appointments.length : undefined,
    },
  ];

  const statusBadge = (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
          summaryVm.isActive
            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
            : "bg-slate-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
        }`}
      >
        {summaryVm.isActive ? t("active") : t("inactive")}
      </span>
      {summaryVm.isFleetCustomer ? (
        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-900/50 dark:text-teal-200">
          {t("fleet")}
        </span>
      ) : null}
    </div>
  );

  return (
    <EntityDetailShell
      backHref="/customers"
      backLabel={t("backToCustomers")}
      title={summaryVm.displayName}
      subtitle={summaryVm.subtitle}
      statusBadge={statusBadge}
      stats={stats}
      tabs={tabItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as CustomerDetailTabId)}
      banner={
        mainError && customer ? (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
            {mainError}
          </div>
        ) : null
      }
    >
      {activeTab === "overview" ? (
        <CustomerOverview
          customer={customer}
          contacts={contacts}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          locationLoading={locationLoading}
        />
      ) : null}
      {activeTab === "vehicles" ? (
        <CustomerVehicles
          vehicles={vehicles}
          loading={vehiclesLoading}
          error={vehiclesError}
          customerId={customerId}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          onRetry={() => void refetchVehicles()}
          onAddVehicle={() => setCreateVehicleOpen(true)}
        />
      ) : null}
      {activeTab === "history" ? (
        <CustomerHistory
          estimates={estimates}
          creditMemos={creditMemos}
          loading={historyLoading}
          error={historyError}
          onRetry={() => void refetchHistory()}
        />
      ) : null}
      {activeTab === "appointments" ? (
        <CustomerAppointments
          items={appointments}
          loading={appointmentsLoading}
          error={appointmentsError}
          onRetry={() => void refetchAppointments()}
        />
      ) : null}
      {createVehicleOpen ? (
        <CreateVehicleSlideover
          onClose={() => setCreateVehicleOpen(false)}
          companyId={selectedCompanyId}
          shopId={selectedShopId}
          customerId={customerId}
          customerName={customer.fullName || [customer.firstName, customer.lastName].filter(Boolean).join(" ")}
          locationLoading={locationLoading}
          defaultRegistrationStateCode={defaultRegistrationStateCode}
          defaultRegistrationState={defaultRegistrationState}
          onCreated={() => {
            void refetchVehicles();
          }}
        />
      ) : null}
    </EntityDetailShell>
  );
}
