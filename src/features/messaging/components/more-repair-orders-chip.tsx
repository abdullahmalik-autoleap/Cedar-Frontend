"use client"; // Client: hover/focus-triggered popover state

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { OpenRepairOrderSummary } from "../hooks/use-open-repair-orders";

// ── Types ────────────────────────────────────────────

interface MoreRepairOrdersChipProps {
  repairOrders: OpenRepairOrderSummary[];
}

const CLOSE_DELAY_MS = 120;

// ── Component ────────────────────────────────────────

export const MoreRepairOrdersChip = ({ repairOrders }: MoreRepairOrdersChipProps) => {
  const t = useTranslations("messaging");
  const [isOpen, setIsOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openNow = useCallback(() => {
    clearCloseTimer();
    setIsOpen(true);
  }, [clearCloseTimer]);

  const closeSoon = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  if (repairOrders.length === 0) return null;

  return (
    <div
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onFocus={openNow}
      onBlur={closeSoon}
    >
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-700/15 dark:text-teal-300"
      >
        {t("openRepairOrderMoreChip", { count: repairOrders.length })}
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute left-1/2 top-full z-20 mt-1 min-w-[9rem] -translate-x-1/2 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-md dark:border-navy-600 dark:bg-navy-800"
        >
          {repairOrders.map((order) => (
            <Link
              key={order.id}
              href={`/repair-orders/${order.id}`}
              role="menuitem"
              className="block whitespace-nowrap px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-navy-700"
            >
              {t("openRepairOrderChip", { id: order.code ?? order.id })}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
};
