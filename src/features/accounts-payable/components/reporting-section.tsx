"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { useLocation } from "@/shared/providers/location-provider";

import { SupplierAgingPanel } from "./supplier-aging-panel";
import { SupplierSpendingPanel } from "./supplier-spending-panel";

type ReportingView = "spending" | "aging";

export const ReportingSection = () => {
  const t = useTranslations("accountsPayable");
  const tCommon = useTranslations("common");
  const tSidebar = useTranslations("sidebar");
  const { selectedShopId, selectedCompanyId, loading: locationLoading } = useLocation();
  const [view, setView] = useState<ReportingView>("spending");

  return (
    <div>
      <div
        className="mb-4 flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-900"
        role="tablist"
        aria-label={t("reportingSubNavLabel")}
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "spending"}
          id="ap-reporting-sub-spend"
          onClick={() => setView("spending")}
          className={
            view === "spending"
              ? "rounded-full bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white dark:bg-teal-600"
              : "rounded-full px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          }
        >
          {t("reportingSubSpending")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "aging"}
          id="ap-reporting-sub-aging"
          onClick={() => setView("aging")}
          className={
            view === "aging"
              ? "rounded-full bg-teal-700 px-4 py-1.5 text-sm font-semibold text-white dark:bg-teal-600"
              : "rounded-full px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          }
        >
          {t("reportingSubAging")}
        </button>
      </div>

      {!selectedShopId && !locationLoading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{tSidebar("selectLocation")}</p>
      ) : locationLoading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{tCommon("loading")}</p>
      ) : view === "spending" ? (
        <SupplierSpendingPanel
          selectedCompanyId={selectedCompanyId}
          selectedShopId={selectedShopId}
          locationLoading={locationLoading}
        />
      ) : (
        <SupplierAgingPanel
          selectedCompanyId={selectedCompanyId}
          selectedShopId={selectedShopId}
          locationLoading={locationLoading}
        />
      )}
    </div>
  );
};
