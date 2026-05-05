"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";
import { Languages, Printer, Tags } from "lucide-react";

import { cn } from "@/shared/lib/cn";

interface SettingsLinkItem {
  href: string;
  key: "tags" | "oilStickerPrinting" | "catalogLanguages";
  icon: LucideIcon;
}

const SETTINGS_LINKS: SettingsLinkItem[] = [
  { href: "/settings/tags", key: "tags", icon: Tags },
  { href: "/settings/oil-sticker", key: "oilStickerPrinting", icon: Printer },
  { href: "/settings/catalog-languages", key: "catalogLanguages", icon: Languages },
];

const ROW_HEIGHT_CLASS = "h-9";

export const SettingsSecondaryNav = () => {
  const t = useTranslations("settings");
  const pathname = usePathname();

  return (
    <aside
      className="flex h-screen w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-gray-900"
      data-testid="settings-secondary-nav"
    >
      <p className="px-3 pb-1 pt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
        {t("title")}
      </p>

      <nav aria-label={t("title")} className="min-h-0 flex-1 overflow-y-auto py-1">
        <ul>
          {SETTINGS_LINKS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 transition-colors duration-150",
                    ROW_HEIGHT_CLASS,
                    active
                      ? "bg-teal-50 font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-200"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" strokeWidth={1.5} />
                  <span className="truncate text-sm">{t(item.key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};
