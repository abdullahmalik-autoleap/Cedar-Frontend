"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { parseCatalogTab } from "@/features/catalog/lib/catalog-constants";
import { CatalogLanguageProvider } from "@/features/catalog/lib/catalog-language-provider";

import { CatalogTabBar } from "./catalog-tab-bar";
import { CatalogTabPanels } from "./catalog-tab-panels";

export const CatalogScreen = () => {
  const t = useTranslations("catalog");
  const searchParams = useSearchParams();
  const activeTab = parseCatalogTab(searchParams.get("tab"));

  return (
    <CatalogLanguageProvider>
      <div data-testid="catalog-screen" className="min-h-0 flex-1 bg-slate-50 font-sans dark:bg-gray-950">
        <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-5">
          <header className="mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("title")}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("subtitle")}</p>
          </header>
          <CatalogTabBar activeTab={activeTab} />
          <div className="mt-4" role="tabpanel" aria-labelledby={`catalog-tab-${activeTab}`}>
            <CatalogTabPanels key={activeTab} activeTab={activeTab} />
          </div>
        </div>
      </div>
    </CatalogLanguageProvider>
  );
};
