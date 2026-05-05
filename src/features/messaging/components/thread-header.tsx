"use client"; // Client: interactive close toggle and deep-link actions

// ── Imports ──────────────────────────────────────────
import Link from "next/link";
import { ArchiveRestore, ArchiveX, Car, ChevronLeft, Phone } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { OpenRepairOrderSummary } from "../hooks/use-open-repair-orders";
import { formatPhone } from "../lib/formatters";
import { MoreRepairOrdersChip } from "./more-repair-orders-chip";

const MAX_RO_CHIPS = 2;

// ── Types ────────────────────────────────────────────

interface ThreadHeaderProps {
  canSendSms: boolean;
  contact: string;
  customerId: string;
  customerName: string;
  isContactClosed: boolean;
  isTogglePending: boolean;
  onBackToInbox: () => void;
  onToggleConversation: () => void;
  openRepairOrders: OpenRepairOrderSummary[];
  vehicleLabel: string | null;
}

// ── Component ────────────────────────────────────────

export const ThreadHeader = ({
  canSendSms,
  contact,
  customerId,
  customerName,
  isContactClosed,
  isTogglePending,
  onBackToInbox,
  onToggleConversation,
  openRepairOrders,
  vehicleLabel,
}: ThreadHeaderProps) => {
  const t = useTranslations("messaging");
  const visibleRepairOrders = openRepairOrders.slice(0, MAX_RO_CHIPS);
  const hiddenRepairOrders = openRepairOrders.slice(MAX_RO_CHIPS);

  return (
    <div className="flex shrink-0 flex-col gap-2 border-b border-slate-200 px-5 py-3 dark:border-navy-600">
      <div className="grid grid-cols-[auto_1fr_auto] items-start gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToInbox}
            className="mb-1 inline-flex items-center gap-0.5 text-xs text-slate-500 hover:text-slate-700 md:hidden dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            {t("backToInbox")}
          </button>
          <Link
            className="block whitespace-nowrap text-sm font-semibold text-slate-900 hover:text-teal-700 dark:text-slate-100 dark:hover:text-teal-400"
            href={`/customers/${customerId}`}
          >
            {customerName}
          </Link>
          <div className="mt-0.5 flex items-center gap-2 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex shrink-0 items-center gap-1">
              <Phone className="h-3 w-3" strokeWidth={1.5} />
              <span>{formatPhone(contact)}</span>
            </span>
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
                vehicleLabel
                  ? "border-slate-300 bg-white text-slate-700 shadow-xs dark:border-navy-500 dark:bg-navy-700 dark:text-slate-100"
                  : "border-slate-200 bg-slate-50 text-slate-500 dark:border-navy-600 dark:bg-navy-700 dark:text-slate-400"
              )}
            >
              <Car className="h-3 w-3 shrink-0" strokeWidth={1.5} />
              <span>{vehicleLabel ?? t("noVehicle")}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {visibleRepairOrders.length > 0 ? (
            <>
              {visibleRepairOrders.map((order) => (
                <Link
                  key={order.id}
                  className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-700/15 dark:text-teal-300"
                  href={`/repair-orders/${order.id}`}
                >
                  {t("openRepairOrderChip", { id: order.code ?? order.id })}
                </Link>
              ))}
              {hiddenRepairOrders.length > 0 ? (
                <MoreRepairOrdersChip repairOrders={hiddenRepairOrders} />
              ) : null}
            </>
          ) : (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-navy-600 dark:text-slate-400">
              {t("noOpenRepairOrder")}
            </span>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onToggleConversation}
            disabled={isTogglePending}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              isContactClosed
                ? "bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-700/15 dark:text-teal-400"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-600 dark:text-slate-300 dark:hover:bg-navy-500",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {isContactClosed ? (
              <>
                <ArchiveRestore className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t("toggleReopen")}
              </>
            ) : (
              <>
                <ArchiveX className="h-3.5 w-3.5" strokeWidth={1.5} />
                {t("toggleClose")}
              </>
            )}
          </button>
        </div>
      </div>

      {!canSendSms ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
            {t("optOutBadge")}
          </span>
        </div>
      ) : null}
    </div>
  );
};
