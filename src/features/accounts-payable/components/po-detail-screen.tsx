"use client";



import { Button } from "@/shared/components/ui/button";
import { useParams, useSearchParams } from "next/navigation";
import { Building2, CircleDollarSign, FileText, Hash } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import {
  PURCHASE_ORDER_DETAIL_PARTSTECH_NOT_FOUND,
  usePurchaseOrderDetail,
} from "@/features/accounts-payable/hooks/use-purchase-order-detail";
import { formatApCurrency } from "@/features/accounts-payable/lib/formatters";
import {
  EntityDetailShell,
  type EntityStatItem,
} from "@/shared/components/layout/entity-detail-shell";
import { useLocation } from "@/shared/providers/location-provider";

import { PoDetailActivity } from "./po-detail-activity";
import { PoDetailItemsTable } from "./po-detail-items-table";
import { PoDetailPayments } from "./po-detail-payments";
import { PoStatusBadge } from "./po-status-badge";

export type PODetailTabId = "items" | "payments" | "activity";

export const PurchaseOrderDetailScreen = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const purchaseOrderId = typeof params.id === "string" ? params.id : "";
  const partsTechEstimateId = searchParams.get("estimateId");
  const t = useTranslations("accountsPayable");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const locale = useLocale();
  const {
    selectedShopId,
    selectedCompanyId,
    loading: locationLoading,
  } = useLocation();

  const [activeTab, setActiveTab] = useState<PODetailTabId>("items");

  const {
    detail,
    payments,
    activity,
    detailLoading,
    paymentsLoading,
    activityLoading,
    detailError,
    refetchDetail,
  } = usePurchaseOrderDetail(
    purchaseOrderId,
    partsTechEstimateId,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  const title = detail?.code?.trim() ? `${t("poTitlePrefix")} ${detail.code.trim()}` : t("detailTitleFallback");
  const subtitle = detail?.supplier?.name?.trim() || null;

  const grand =
    detail?.total?.grand != null
      ? detail.total.grand
      : detail?.total?.afterTax != null
        ? detail.total.afterTax
          : undefined;
  const unpaid = detail?.total?.unpaid;

  const unpaidHighlight: EntityStatItem["highlight"] =
    (unpaid ?? 0) > 0 ? "amber" : undefined;

  const stats: EntityStatItem[] = [
    {
      label: t("statSupplier"),
      value: subtitle ?? "—",
      icon: Building2,
    },
    {
      label: t("statBillNumber"),
      value: detail?.billNumber?.trim() || "—",
      icon: FileText,
    },
    {
      label: t("statGrandTotal"),
      value: formatApCurrency(grand, locale),
      icon: CircleDollarSign,
    },
    {
      label: t("statUnpaid"),
      value: formatApCurrency(unpaid, locale),
      icon: Hash,
      highlight: unpaidHighlight,
    },
  ];

  const tabs = [
    { id: "items" as const, label: t("detailTabItems") },
    { id: "payments" as const, label: t("detailTabPayments") },
    { id: "activity" as const, label: t("detailTabActivity") },
  ];

  const bannerMessage =
    detailError === PURCHASE_ORDER_DETAIL_PARTSTECH_NOT_FOUND
      ? t("detailPartsTechNotFound")
      : detailError;

  const banner =
    bannerMessage != null && bannerMessage.length > 0 ? (
      <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <p>{bannerMessage}</p>
        <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void refetchDetail()}>{t("retryLoad")}</Button>
      </div>
    ) : null;

  if (!purchaseOrderId) {
    return (
      <div className="min-h-0 flex-1 bg-slate-50 p-6 font-sans dark:bg-gray-950">
        <p className="text-sm text-gray-600 dark:text-gray-400">{t("detailInvalidId")}</p>
      </div>
    );
  }

  if (locationLoading) {
    return (
      <div className="min-h-0 flex-1 bg-slate-50 p-6 font-sans dark:bg-gray-950">
        <p className="text-sm text-gray-600 dark:text-gray-400">{tCommon("loading")}</p>
      </div>
    );
  }

  if (!selectedShopId) {
    return (
      <div className="min-h-0 flex-1 bg-slate-50 p-6 font-sans dark:bg-gray-950">
        <p className="text-sm text-gray-600 dark:text-gray-400">{tSidebar("selectLocation")}</p>
      </div>
    );
  }

  if (detailLoading && detail == null) {
    return (
      <div className="min-h-0 flex-1 bg-slate-50 p-6 font-sans dark:bg-gray-950">
        <p className="text-sm text-gray-600 dark:text-gray-400">{tCommon("loading")}</p>
      </div>
    );
  }

  return (
    <EntityDetailShell
      backHref="/accounts-payable?tab=purchaseOrders"
      backLabel={t("backToPurchaseOrders")}
      title={title}
      subtitle={subtitle}
      statusBadge={<PoStatusBadge pOStatus={detail?.pOStatus} />}
      stats={stats}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as PODetailTabId)}
      banner={banner}
    >
      {activeTab === "items" ? (
        <PoDetailItemsTable items={detail?.items ?? []} />
      ) : null}
      {activeTab === "payments" ? (
        <PoDetailPayments payments={payments} loading={paymentsLoading} />
      ) : null}
      {activeTab === "activity" ? (
        <PoDetailActivity entries={activity} loading={activityLoading} />
      ) : null}
    </EntityDetailShell>
  );
};
