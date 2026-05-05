"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { parseInventoryTab } from "@/features/inventory/lib/inventory-constants";

import { InventoryTabBar } from "./inventory-tab-bar";
import { InventoryTabPanels } from "./inventory-tab-panels";

export const InventoryScreen = () => {
  const t = useTranslations("inventory");
  const searchParams = useSearchParams();
  const activeTab = parseInventoryTab(searchParams.get("tab"));

  return (
    <div className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950">
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {t("title")}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("subtitle")}
          </p>
        </header>
        <InventoryTabBar activeTab={activeTab} />
        <div
          className="mt-4"
          role="tabpanel"
          aria-labelledby={`inv-tab-${activeTab}`}
        >
          <InventoryTabPanels key={activeTab} activeTab={activeTab} />
        </div>
      </div>
    </div>
  );
};
