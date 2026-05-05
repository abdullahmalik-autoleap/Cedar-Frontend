"use client";

import Image from "next/image";
import Link from "next/link";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, GripVertical, Wrench } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/shared/lib/cn";

import type { WorkboardOrderCard } from "../types";

import {
  getRowFlagCount,
  getServiceProgressLabel,
  getVehicleRowAccent,
  rowHasPartsAwaiting,
  toPaymentBadge,
} from "../lib/vehicle-row-utils";

import { useCommandCenterDnd } from "./command-center-dnd-context";

const PAYMENT_TONE_CLASS: Record<"success" | "warning" | "info", string> = {
  success: "bg-green-100 text-green-700 dark:bg-[rgba(21,128,61,0.15)] dark:text-green-400",
  warning: "bg-amber-100 text-amber-800 dark:bg-[rgba(217,119,6,0.15)] dark:text-amber-300",
  info: "bg-blue-100 text-blue-700 dark:bg-[rgba(29,78,216,0.15)] dark:text-blue-300",
};

interface VehicleRowProps {
  order: WorkboardOrderCard;
}

export const VehicleRow = ({ order }: VehicleRowProps) => {
  const t = useTranslations("commandCenter");
  const { draggingKind, techHoverOrderId } = useCommandCenterDnd();
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: order.orderId,
    data: { type: "vehicleRow" as const, card: order },
  });

  const flags = getRowFlagCount(order);
  const paymentBadge = toPaymentBadge(order);
  const vehiclePhotoUrl = order.vehicle?.imgUrl?.trim() || null;
  const vehicleLabel = order.vehicle?.name || t("vehicles.noVehicle");
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
  };

  const techHighlight = draggingKind === "tech" && techHoverOrderId === order.orderId;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 rounded-md border border-slate-100 border-l-4 px-2 py-2 hover:bg-slate-50",
        "dark:border-[#243044] dark:hover:bg-[#1A2234]",
        getVehicleRowAccent(order),
        flags > 0 && "bg-red-50/40 dark:bg-[rgba(185,28,28,0.1)]",
        techHighlight && "ring-2 ring-teal-400 ring-offset-1 ring-offset-white dark:ring-offset-[#111827]"
      )}
    >
      <button
        type="button"
        className="cursor-grab touch-none rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-[#243044] dark:hover:text-slate-300"
        aria-label={t("vehicles.dragRow")}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" strokeWidth={1.5} />
      </button>

      <Link className="flex min-w-0 flex-1 items-center gap-2" href={`/repair-orders/${order.orderId}`}>
        <div className="w-[90px] shrink-0">
          <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400">RO#{order.code}</p>
          <p className="flex items-center gap-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
            <Wrench className="h-3 w-3 text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
            {getServiceProgressLabel(order)}
          </p>
        </div>

        {vehiclePhotoUrl ? (
          <div
            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-[#243044] dark:bg-[#1A2234]"
            aria-hidden
          >
            <Image
              src={vehiclePhotoUrl}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{vehicleLabel}</p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {order.customer?.displayName || t("vehicles.noCustomer")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {flags > 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-[rgba(185,28,28,0.15)] dark:text-red-400">
              <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
              {flags}
            </span>
          ) : null}
          {rowHasPartsAwaiting(order) ? (
            <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-[rgba(29,78,216,0.15)] dark:text-blue-300">
              P:{order.itemDelivered ?? 0}/{order.itemOrdered ?? 0}
            </span>
          ) : null}
          {paymentBadge ? (
            <span
              className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-bold", PAYMENT_TONE_CLASS[paymentBadge.tone])}
            >
              {t(`vehicles.payment.${paymentBadge.label}`)}
            </span>
          ) : null}
        </div>
      </Link>
    </div>
  );
};
