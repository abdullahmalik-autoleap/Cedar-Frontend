"use client"; // Client: uses useState for mobile drawer

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";

import { BrandLogo } from "@/shared/components/brand/brand-logo";
import { recordTabPath } from "../hooks/use-tab-memory";
import { useTechIdentity } from "../../shared/hooks/use-tech-identity";
import { useTechUnreadCount } from "../../notifications/hooks/use-tech-notifications";
import { useTechWorkSocket } from "../hooks/use-tech-work-socket";

import { PendingServiceStartProvider } from "../hooks/use-pending-service-start";

import { RepairGuideProvider } from "../../repair-guide/components/repair-guide-context";
import { ServiceAlertProvider } from "../../notifications/components/service-alert-provider";
import { TechSidebar, TechBottomNav } from "./tech-nav";

// ── Subscribes to real-time tech/order events (no UI) ─

function TechWorkSocketBridge() {
  const { techId } = useTechIdentity();
  const pathname = usePathname();
  const match = /^\/tech\/jobs\/([^/]+)/.exec(pathname);
  const segment = match?.[1];
  const estimateIdOnPage =
    segment && segment !== ".." && segment.length > 0 ? segment : undefined;
  useTechWorkSocket(techId, estimateIdOnPage);
  return null;
}

// ── Component ────────────────────────────────────────

export function TechShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const { data: unread } = useTechUnreadCount();
  const hasUnread = (unread?.unreadCount ?? 0) > 0;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    recordTabPath(pathname);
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
    <RepairGuideProvider>
      <PendingServiceStartProvider>
        <ServiceAlertProvider>
          <div className="flex min-h-screen bg-slate-50">
            <TechWorkSocketBridge />
            {/* Desktop sidebar */}
            <div className="hidden md:block">
              <TechSidebar />
            </div>

            <div className="flex flex-1 min-w-0 flex-col">
              {/* Mobile header — matches Flutter Appbar: centered logo, prefix/suffix slots */}
              <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100"
                  aria-label={t("menuAriaLabel")}
                >
                  <Menu className="h-5 w-5" strokeWidth={1.5} />
                </button>
                <BrandLogo
                  alt={t("logoAlt")}
                  width={110}
                  height={22}
                  priority
                  style={{ width: "auto", height: "auto" }}
                />
                <Link
                  href="/tech/notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100"
                  aria-label={t("notificationsAriaLabel")}
                >
                  <Bell className="h-5 w-5" strokeWidth={1.5} />
                  {hasUnread && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-600" />
                  )}
                </Link>
              </header>

              <main className="flex-1 pb-16 md:pb-0">{children}</main>
            </div>

            <TechBottomNav />

            {/* Mobile drawer overlay */}
            {drawerOpen && (
              <div className="fixed inset-0 z-50 md:hidden">
                <div
                  className="absolute inset-0 bg-black/50 transition-opacity"
                  onClick={closeDrawer}
                />
                <div className="relative h-full w-72 max-w-[80vw]">
                  <button
                    onClick={closeDrawer}
                    className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                    aria-label={t("closeAriaLabel")}
                  >
                    <X className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                  <div className="flex h-full w-full flex-col bg-white">
                    <TechSidebar />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ServiceAlertProvider>
      </PendingServiceStartProvider>
    </RepairGuideProvider>
  );
}
