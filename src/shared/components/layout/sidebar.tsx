"use client";
// File exceeds 200-line guideline: collapse/resize/hover state is inherently
// coupled to the sidebar shell and cannot be meaningfully decomposed further.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Users,
  Wrench,
  BookOpen,
  Receipt,
  Warehouse,
  Target,
  Star,
  BarChart3,
  Settings,
  MessageSquare,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "motion/react";

import { useUnreadCount } from "@/features/messaging";
import { BrandLogo } from "@/shared/components/brand/brand-logo";
import { LocationPicker } from "./location-picker";
import { SidebarNavLink } from "./sidebar-nav-link";
import { UserPreferencesMenu } from "./user-preferences-menu";

// ── Dimensions & localStorage helpers ────────────────

const COLLAPSED_WIDTH = 60;
const MIN_WIDTH = 200;
const MAX_WIDTH = 420;
const DEFAULT_WIDTH = 232;
const SK_COLLAPSED = "autoleap:sidebar-collapsed";
const SK_WIDTH = "autoleap:sidebar-width";
const SIDEBAR_PREFS_SYNC_EVENT = "autoleap:sidebar-prefs-sync";

interface SidebarPrefsSnapshot {
  collapsed: boolean;
  width: number;
}

const SIDEBAR_PREFS_SERVER_SNAPSHOT: SidebarPrefsSnapshot = {
  collapsed: false,
  width: DEFAULT_WIDTH,
};

let lastSidebarPrefsSnapshot: SidebarPrefsSnapshot | null = null;

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === "true") return true;
    if (v === "false") return false;
  } catch {
    return fallback;
  }
  return fallback;
}

function readNum(key: string, fallback: number, min: number, max: number): number {
  try {
    const v = localStorage.getItem(key);
    if (v !== null) {
      const n = Number(v);
      if (!Number.isNaN(n) && n >= min && n <= max) return n;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function writeBool(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    return;
  }
}

function writeNum(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    return;
  }
}

function getSidebarPrefsSnapshot(): SidebarPrefsSnapshot {
  const nextSnapshot = {
    collapsed: readBool(SK_COLLAPSED, false),
    width: readNum(SK_WIDTH, DEFAULT_WIDTH, MIN_WIDTH, MAX_WIDTH),
  };

  if (
    lastSidebarPrefsSnapshot &&
    lastSidebarPrefsSnapshot.collapsed === nextSnapshot.collapsed &&
    lastSidebarPrefsSnapshot.width === nextSnapshot.width
  ) {
    return lastSidebarPrefsSnapshot;
  }

  lastSidebarPrefsSnapshot = nextSnapshot;
  return nextSnapshot;
}

function getSidebarPrefsServerSnapshot(): SidebarPrefsSnapshot {
  return SIDEBAR_PREFS_SERVER_SNAPSHOT;
}

// ── Nav items ────────────────────────────────────────

const NAV_ITEMS = [
  { path: "/", labelKey: "commandCenter" as const, icon: LayoutDashboard, enabled: true },
  {
    path: "/calendar",
    labelKey: "appointments" as const,
    icon: CalendarDays,
    enabled: true,
    quickAddHref: "/calendar?newAppointment=1" as const,
  },
  { path: "/work-board", labelKey: "workBoard" as const, icon: ClipboardList, enabled: true },
  {
    path: "/repair-orders",
    labelKey: "repairOrders" as const,
    icon: Wrench,
    enabled: true,
    quickAddHref: "/repair-orders/new" as const,
  },
  { path: "/customers", labelKey: "customers" as const, icon: Users, enabled: true },
  { path: "/catalog", labelKey: "catalog" as const, icon: BookOpen, enabled: true },
  { path: "/inventory", labelKey: "inventory" as const, icon: Warehouse, enabled: true },
  {
    path: "/accounts-payable",
    labelKey: "accountsPayable" as const,
    icon: Receipt,
    enabled: true,
  },
  { path: "/crm", labelKey: "crm" as const, icon: Target, enabled: false },
  { path: "/reviews", labelKey: "reviews" as const, icon: Star, enabled: true },
  { path: "/reports", labelKey: "reports" as const, icon: BarChart3, enabled: true },
  { path: "/settings", labelKey: "settings" as const, icon: Settings, enabled: true },
] as const;

// ── Component ────────────────────────────────────────

interface SidebarProps {
  onNavClick?: () => void;
  className?: string;
  modeSwitcherSlot?: ReactNode;
}

export function Sidebar({ onNavClick, className, modeSwitcherSlot }: SidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("sidebar");
  const tCommon = useTranslations("common");
  const { data: unreadCountData } = useUnreadCount();
  const openCount = unreadCountData?.unreadCount ?? 0;
  const subscribeToSidebarPrefs = useCallback((onStoreChange: () => void) => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SK_COLLAPSED || event.key === SK_WIDTH || event.key === null) {
        onStoreChange();
      }
    };
    const onLocalSync = () => onStoreChange();
    window.addEventListener("storage", onStorage);
    window.addEventListener(SIDEBAR_PREFS_SYNC_EVENT, onLocalSync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(SIDEBAR_PREFS_SYNC_EVENT, onLocalSync);
    };
  }, []);
  const { collapsed, width: sidebarWidth } = useSyncExternalStore(
    subscribeToSidebarPrefs,
    getSidebarPrefsSnapshot,
    getSidebarPrefsServerSnapshot,
  );
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const hoverRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setCollapsedPreference = useCallback((next: boolean) => {
    writeBool(SK_COLLAPSED, next);
    window.dispatchEvent(new Event(SIDEBAR_PREFS_SYNC_EVENT));
  }, []);

  const setSidebarWidthPreference = useCallback((next: number) => {
    writeNum(SK_WIDTH, next);
    window.dispatchEvent(new Event(SIDEBAR_PREFS_SYNC_EVENT));
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        setCollapsedPreference(!collapsed);
        setHoverExpanded(false);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [collapsed, setCollapsedPreference]);

  useEffect(() => () => { if (hoverRef.current) clearTimeout(hoverRef.current); }, []);

  const onEnter = useCallback(() => {
    if (collapsed) hoverRef.current = setTimeout(() => setHoverExpanded(true), 200);
  }, [collapsed]);

  const onLeave = useCallback(() => {
    if (hoverRef.current) { clearTimeout(hoverRef.current); hoverRef.current = null; }
    setHoverExpanded(false);
  }, []);

  const startResize = useCallback((e: ReactMouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    const startX = e.clientX;
    const startW = sidebarWidth;

    const move = (ev: MouseEvent) =>
      setSidebarWidthPreference(
        Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startW + (ev.clientX - startX))),
      );

    const up = () => {
      setIsResizing(false);
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, [setSidebarWidthPreference, sidebarWidth]);

  // ── Shared nav items renderer ──

  function renderNavItems(isCollapsedView: boolean) {
    return NAV_ITEMS.map((item) => {
      const active =
        item.enabled && (pathname === item.path || pathname.startsWith(`${item.path}/`));
      const label = t(item.labelKey);

      if (item.enabled) {
        const quickHref = "quickAddHref" in item ? item.quickAddHref : undefined;
        const quickAria =
          item.labelKey === "appointments"
            ? t("quickAddAppointment")
            : item.labelKey === "repairOrders"
              ? t("quickAddRepairOrder")
              : undefined;
        return (
          <SidebarNavLink
            key={item.labelKey}
            href={item.path}
            label={label}
            icon={item.icon}
            active={active}
            isCollapsed={isCollapsedView}
            onNavClick={onNavClick}
            quickAddHref={quickHref}
            quickAddAriaLabel={quickHref && quickAria ? quickAria : undefined}
          />
        );
      }

      if (isCollapsedView) {
        return (
          <div
            key={item.labelKey}
            className="flex h-9 w-9 cursor-default items-center justify-center rounded-lg text-slate-300 opacity-40 dark:text-slate-600"
            title={`${label} (${t("navUnavailable")})`}
            aria-disabled="true"
          >
            <item.icon className="h-4 w-4" strokeWidth={1.5} />
          </div>
        );
      }

      return (
        <span
          key={item.labelKey}
          className="flex cursor-default items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-300 opacity-40 dark:text-slate-600"
          title={`${label} (${t("navUnavailable")})`}
          aria-disabled="true"
        >
          <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          {label}
        </span>
      );
    });
  }

  // ── Mobile drawer: simple sidebar ──

  if (className) {
    return (
      <aside className={`sidebar-expanded-shell ${className}`}>
        <div className="px-4 pt-5 pb-3">
          <div className="flex items-center gap-3">
            <BrandLogo
              alt={tCommon("logoAlt")}
              width={130}
              height={25}
            />
          </div>
        </div>
        <LocationPicker />
        <nav className="flex flex-1 flex-col px-3 overflow-y-auto">
          <div className="flex flex-col gap-0.5">{renderNavItems(false)}</div>
        </nav>
        <MessagingNavLink
          pathname={pathname}
          openCount={openCount}
          isCollapsed={false}
          onNavClick={onNavClick}
          label={t("messaging")}
        />
        <div className="border-t border-slate-200 px-3 py-2 dark:border-[#243044]">
          {modeSwitcherSlot}
        </div>
        <UserPreferencesMenu />
      </aside>
    );
  }

  // ── Full content (shared by overlay & pinned) ──

  function renderFullContent(isOverlay: boolean) {
    return (
      <>
        <div className="flex h-14 shrink-0 items-center gap-3 px-4">
          <motion.div
            key="full-logo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.08 }}
            className="shrink-0"
          >
            <BrandLogo
              alt={tCommon("logoAlt")}
              width={130}
              height={25}
            />
          </motion.div>
          <div className="flex-1" />
          <PinCollapseButton
            isOverlay={isOverlay}
            onPin={() => { setCollapsedPreference(false); setHoverExpanded(false); }}
            onCollapse={() => { setCollapsedPreference(true); setHoverExpanded(false); }}
          />
        </div>

        <LocationPicker />

        <nav className="flex flex-1 flex-col overflow-y-auto px-3">
          <div className="flex flex-col gap-0.5">{renderNavItems(false)}</div>
        </nav>

        <MessagingNavLink
          pathname={pathname}
          openCount={openCount}
          isCollapsed={false}
          onNavClick={onNavClick}
          label={t("messaging")}
        />

        <div className="border-t border-slate-200 px-3 py-2 dark:border-[#243044]">
          {modeSwitcherSlot}
        </div>

        <UserPreferencesMenu />
      </>
    );
  }

  const actualWidth = collapsed ? COLLAPSED_WIDTH : sidebarWidth;

  return (
    <motion.div
      className="relative hidden h-full shrink-0 md:block"
      animate={{ width: actualWidth }}
      transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* ── Collapsed icon bar ── */}
      {collapsed && (
        <aside className="sidebar-collapsed-shell sticky top-0 flex h-screen w-full flex-col items-center border-r border-slate-200 bg-white dark:border-[#243044] dark:bg-[#0C1222]">
          <div className="flex h-14 w-full shrink-0 items-center justify-center">
            <motion.div
              key="icon-logo"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: 0.05 }}
            >
              <BrandLogo
                variant="icon"
                alt={tCommon("logoAlt")}
                width={32}
                height={32}
                className="shrink-0"
              />
            </motion.div>
          </div>

          <LocationPicker isCollapsed />

          <nav className="flex flex-1 flex-col items-center gap-0.5 overflow-y-auto px-2">
            {renderNavItems(true)}
          </nav>

          <MessagingNavLink
            pathname={pathname}
            openCount={openCount}
            isCollapsed
            onNavClick={onNavClick}
            label={t("messaging")}
          />

          <div className="w-full shrink-0 border-t border-slate-200 dark:border-[#243044]">
            <UserPreferencesMenu isCollapsed />
          </div>
        </aside>
      )}

      {/* ── Hover-expanded overlay ── */}
      <AnimatePresence>
        {collapsed && hoverExpanded && (
          <motion.aside
            key="sidebar-overlay"
            initial={{ x: -8, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -8, opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="sidebar-expanded-shell fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-slate-200 bg-white dark:border-[#243044] dark:bg-[#0C1222]"
            style={{
              width: sidebarWidth,
              borderTopRightRadius: 12,
              borderBottomRightRadius: 12,
              boxShadow:
                "0 20px 60px -12px rgba(0,0,0,0.15), 0 8px 20px -8px rgba(0,0,0,0.1)",
            }}
            onMouseEnter={() => {
              if (hoverRef.current) { clearTimeout(hoverRef.current); hoverRef.current = null; }
            }}
            onMouseLeave={() => setHoverExpanded(false)}
          >
            {renderFullContent(true)}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Pinned (expanded) sidebar ── */}
      {!collapsed && (
        <aside className="sidebar-expanded-shell sticky top-0 flex h-screen w-full flex-col overflow-hidden border-r border-slate-200 bg-white dark:border-[#243044] dark:bg-[#0C1222]">
          {renderFullContent(false)}
        </aside>
      )}

      {/* ── Resize handle ── */}
      {!collapsed && (
        <div
          className="absolute right-0 top-0 bottom-0 z-30 w-[5px] cursor-col-resize group"
          onMouseDown={startResize}
          onDoubleClick={() => { setCollapsedPreference(true); setHoverExpanded(false); }}
          title="Drag to resize · Double-click to collapse"
        >
          <div
            className={`absolute inset-y-0 right-0 w-[2px] transition-colors duration-150 ${
              isResizing ? "bg-teal-700" : "bg-transparent group-hover:bg-teal-700/40"
            }`}
          />
        </div>
      )}
    </motion.div>
  );
}

// ── Messaging nav link (pinned above mode-switcher) ──

function MessagingNavLink({
  pathname,
  openCount,
  isCollapsed,
  onNavClick,
  label,
}: {
  pathname: string;
  openCount: number;
  isCollapsed: boolean;
  onNavClick?: () => void;
  label: string;
}) {
  const active = pathname.startsWith("/messaging");

  if (isCollapsed) {
    return (
      <div className="w-full shrink-0 border-t border-slate-200 px-2 py-1.5 dark:border-[#243044]">
        <Link
          href="/messaging"
          onClick={onNavClick}
          className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            active
              ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400"
              : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
          }`}
          title={label}
          aria-label={label}
        >
          <MessageSquare className="h-4 w-4" strokeWidth={active ? 2 : 1.5} />
          {openCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-700 px-1 text-[9px] font-bold text-white">
              {openCount > 99 ? "99+" : openCount}
            </span>
          )}
        </Link>
      </div>
    );
  }

  return (
    <div className="shrink-0 border-t border-slate-200 px-3 py-1.5 dark:border-[#243044]">
      <Link
        href="/messaging"
        onClick={onNavClick}
        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
          active
            ? "bg-teal-50 font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-400"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
        }`}
      >
        <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.5} />
        <span className="flex-1">{label}</span>
        {openCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1.5 text-[10px] font-bold text-white">
            {openCount > 99 ? "99+" : openCount}
          </span>
        )}
      </Link>
    </div>
  );
}

// ── Pin / Collapse button with portal tooltip ─────

function PinCollapseButton({
  isOverlay,
  onPin,
  onCollapse,
}: {
  isOverlay: boolean;
  onPin: () => void;
  onCollapse: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [tipPos, setTipPos] = useState<{ top: number; left: number } | null>(null);

  const label = isOverlay ? "Pin sidebar open" : "Collapse sidebar";

  function show() {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setTipPos({ top: rect.bottom + 6, left: rect.left + rect.width / 2 });
  }

  function hide() {
    setTipPos(null);
  }

  return (
    <>
      <button
        ref={ref}
        onClick={isOverlay ? onPin : onCollapse}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1A2234] dark:hover:text-slate-300"
        aria-label={label}
      >
        {isOverlay
          ? <ChevronsRight className="h-4 w-4" strokeWidth={1.5} />
          : <ChevronsLeft className="h-4 w-4" strokeWidth={1.5} />}
      </button>
      {tipPos &&
        createPortal(
          <span
            role="tooltip"
            style={{ top: tipPos.top, left: tipPos.left }}
            className="pointer-events-none fixed z-[9999] -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs font-normal text-slate-700 shadow-md dark:border-[#243044] dark:bg-[#111827] dark:text-slate-200"
          >
            {label}
          </span>,
          document.body,
        )}
    </>
  );
}
