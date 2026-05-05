"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import type { ReactNode } from "react";

import { BrandLogo } from "@/shared/components/brand/brand-logo";
import { Sidebar } from "./sidebar";

interface DashboardShellProps {
  children: ReactNode;
  modeSwitcherSlot?: ReactNode;
}

export function DashboardShell({ children, modeSwitcherSlot }: DashboardShellProps) {
  const t = useTranslations("common");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    queueMicrotask(() => setDrawerOpen(false));
  }, [pathname]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [drawerOpen]);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar modeSwitcherSlot={modeSwitcherSlot} />

      <div className="flex flex-1 min-w-0 flex-col min-h-0">
        <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-[#243044] dark:bg-[#0C1222] md:hidden">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1A2234]"
            aria-label={t("menuAriaLabel")}
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <BrandLogo
            alt={t("logoAlt")}
            width={110}
            height={22}
          />
          <div className="w-9" />
        </header>

        <main className="flex flex-1 flex-col min-h-0 overflow-y-auto">{children}</main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 transition-opacity"
            onClick={closeDrawer}
          />
          <div className="relative h-full w-72 max-w-[80vw]">
            <button
              onClick={closeDrawer}
              className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
              aria-label={t("closeAriaLabel")}
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Sidebar
              onNavClick={closeDrawer}
              modeSwitcherSlot={modeSwitcherSlot}
              className="flex h-full w-full flex-col bg-white shadow-xl dark:bg-[#0C1222]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
