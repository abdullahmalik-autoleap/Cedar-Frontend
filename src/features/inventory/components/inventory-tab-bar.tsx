"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { INVENTORY_TAB_DEFS } from "@/features/inventory/lib/inventory-constants";
import type { InventoryTabId } from "@/features/inventory/types";

interface InventoryTabBarProps {
  activeTab: InventoryTabId;
}

export const InventoryTabBar = ({ activeTab }: InventoryTabBarProps) => {
  const t = useTranslations("inventory");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function selectTab(id: InventoryTabId) {
    const p = new URLSearchParams(searchParams.toString());
    p.set("tab", id);
    router.push(`${pathname}?${p.toString()}`);
  }

  return (
    <div className="overflow-x-auto border-b border-gray-200 dark:border-gray-700">
      <div
        className="flex min-w-max gap-0.5 px-1 pb-px"
        role="tablist"
        aria-label={t("tabListLabel")}
      >
        {INVENTORY_TAB_DEFS.map((def) => {
          const isActive = activeTab === def.id;
          return (
            <button
              key={def.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              id={`inv-tab-${def.id}`}
              onClick={() => selectTab(def.id)}
              className={`shrink-0 rounded-t-lg border border-b-0 px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "border-gray-200 bg-white text-teal-700 dark:border-gray-700 dark:bg-gray-900 dark:text-teal-400"
                  : "border-transparent bg-transparent text-gray-500 hover:bg-slate-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
              }`}
            >
              {t(def.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
};
