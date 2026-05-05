"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const QUICK_ADD_HOVER_MS = 500;

interface SidebarNavLinkProps {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  isCollapsed?: boolean;
  onNavClick?: () => void;
  quickAddHref?: string;
  quickAddAriaLabel?: string;
}

export function SidebarNavLink({
  href,
  label,
  icon: Icon,
  active,
  isCollapsed,
  onNavClick,
  quickAddHref,
  quickAddAriaLabel,
}: SidebarNavLinkProps) {
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current != null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = undefined;
    }
  }, []);

  const handlePointerEnter = useCallback(() => {
    if (!quickAddHref || isCollapsed) return;
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      setShowQuickAdd(true);
    }, QUICK_ADD_HOVER_MS);
  }, [clearHoverTimer, quickAddHref, isCollapsed]);

  const handlePointerLeave = useCallback(() => {
    clearHoverTimer();
    setShowQuickAdd(false);
  }, [clearHoverTimer]);

  useEffect(() => () => clearHoverTimer(), [clearHoverTimer]);

  if (isCollapsed) {
    return (
      <Link
        href={href}
        onClick={() => onNavClick?.()}
        title={label}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
          active
            ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
        }`}
      >
        <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.5} />
      </Link>
    );
  }

  return (
    <div
      className="group relative flex w-full items-center gap-0.5 rounded-lg"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <Link
        href={href}
        onClick={() => onNavClick?.()}
        className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
          active
            ? "bg-teal-50 font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-400"
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-[#1A2234] dark:hover:text-slate-200"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.5} />
        <span className="truncate">{label}</span>
      </Link>

      {quickAddHref && quickAddAriaLabel ? (
        <Link
          href={quickAddHref}
          onClick={() => onNavClick?.()}
          aria-label={quickAddAriaLabel}
          title={quickAddAriaLabel}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-600/25 bg-teal-50 text-teal-800 shadow-sm transition-all hover:bg-teal-100 hover:border-teal-600/40 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200 dark:hover:bg-teal-900/50 ${
            showQuickAdd
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-90 opacity-0"
          }`}
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
