"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { parseAPTab } from "@/features/accounts-payable/lib/ap-constants";

import { ApTabBar } from "./ap-tab-bar";
import { ApTabPanels } from "./ap-tab-panels";

export const AccountsPayableScreen = () => {
  const t = useTranslations("accountsPayable");
  const searchParams = useSearchParams();
  const activeTab = parseAPTab(searchParams.get("tab"));

  return (
    <div className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950">
      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
        <header className="mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("title")}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
        </header>
        <ApTabBar activeTab={activeTab} />
        <div className="mt-4" role="tabpanel" aria-labelledby={`ap-tab-${activeTab}`}>
          <ApTabPanels key={activeTab} activeTab={activeTab} />
        </div>
      </div>
    </div>
  );
};
