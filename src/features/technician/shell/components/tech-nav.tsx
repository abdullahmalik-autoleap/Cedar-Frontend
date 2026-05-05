"use client"; // Client: uses usePathname for active link detection

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wrench,
  MessageSquare,
  DollarSign,
  CircleUser,
  Bell,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { BrandLogo } from "@/shared/components/brand/brand-logo";
import { LocationPicker } from "@/shared/components/layout/location-picker";

import { getTabPath } from "../hooks/use-tab-memory";
import { useTechUnreadCount } from "../../notifications/hooks/use-tech-notifications";
import { ModeSwitcher } from "./mode-switcher";

// ── Types ────────────────────────────────────────────

interface NavItem {
  path: string;
  labelKey: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { path: "/tech", labelKey: "home", icon: Home },
  { path: "/tech/jobs", labelKey: "jobs", icon: Wrench },
  { path: "/tech/messages", labelKey: "messages", icon: MessageSquare },
  { path: "/tech/earnings", labelKey: "earnings", icon: DollarSign },
  { path: "/tech/account", labelKey: "account", icon: CircleUser },
];

// ── Bottom bar (mobile) ──────────────────────────────

export function TechBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white shadow-xs md:hidden">
      <div className="flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const active =
            item.path === "/tech"
              ? pathname === "/tech"
              : pathname.startsWith(item.path);

          const href = item.path === "/tech" ? item.path : getTabPath(item.path);

          return (
            <Link
              key={item.path}
              href={href}
              className={`relative flex flex-1 flex-col items-center py-3 transition-colors ${
                active ? "text-teal-700" : "text-slate-400"
              }`}
            >
              <item.icon className="h-6 w-6" strokeWidth={1.5} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ── Sidebar (desktop/tablet) ─────────────────────────

export function TechSidebar() {
  const pathname = usePathname();
  const t = useTranslations("techNav");
  const tCommon = useTranslations("common");
  const { data: unread } = useTechUnreadCount();
  const unreadCount = unread?.unreadCount ?? 0;

  return (
    <aside className="sticky top-0 flex h-screen w-52 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="px-4 pt-5 pb-3">
        <BrandLogo
          alt={tCommon("logoAlt")}
          width={120}
          height={24}
          priority
          style={{ width: "auto", height: "auto" }}
        />
      </div>

      <div className="px-3 pb-3">
        <div className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700">
          {t("techMode")}
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3">
        {NAV_ITEMS.map((item) => {
          const active =
            item.path === "/tech"
              ? pathname === "/tech"
              : pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "border-l-2 border-teal-700 bg-teal-50 font-semibold text-slate-900"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span className="flex-1">{t(item.labelKey)}</span>
            </Link>
          );
        })}

        {/* Notifications in sidebar only (not in bottom nav) */}
        <Link
          href="/tech/notifications"
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
            pathname.startsWith("/tech/notifications")
              ? "border-l-2 border-teal-700 bg-teal-50 font-semibold text-slate-900"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Bell className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span className="flex-1">{t("notifications")}</span>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1.5 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>
      </nav>

      <LocationPicker />

      <div className="border-t border-slate-200 p-3">
        <ModeSwitcher />
      </div>
    </aside>
  );
}
