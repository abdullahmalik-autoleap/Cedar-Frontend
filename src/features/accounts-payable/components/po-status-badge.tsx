"use client";

import { useTranslations } from "next-intl";

import { poCellText } from "@/features/accounts-payable/lib/formatters";

interface PoStatusBadgeProps {
  pOStatus: unknown;
}

function normalizeStatus(raw: unknown): string {
  return poCellText(raw).toLowerCase();
}

type StatusVariant =
  | "draft"
  | "ordered"
  | "received"
  | "delivered"
  | "partialDelivered"
  | "cancelled"
  | "unordered"
  | "unknown";

function resolveVariant(key: string): StatusVariant {
  if (key.includes("cancel")) return "cancelled";
  if (key === "unordered" || key.includes("unordered")) return "unordered";
  if (key.includes("partial") && key.includes("deliver")) return "partialDelivered";
  if (key === "draft") return "draft";
  if (key === "ordered") return "ordered";
  if (key === "received") return "received";
  if (key === "delivered" || (key.includes("deliver") && !key.includes("partial"))) return "delivered";
  return "unknown";
}

export const PoStatusBadge = ({ pOStatus }: PoStatusBadgeProps) => {
  const t = useTranslations("accountsPayable");
  const key = normalizeStatus(pOStatus);
  const variant = resolveVariant(key);

  const label =
    variant === "draft"
      ? t("poStatusDraft")
      : variant === "ordered"
        ? t("poStatusOrdered")
        : variant === "received"
          ? t("poStatusReceived")
          : variant === "delivered"
            ? t("poStatusDelivered")
            : variant === "partialDelivered"
              ? t("poStatusPartiallyDelivered")
              : variant === "cancelled"
                ? t("poStatusCancelled")
                : variant === "unordered"
                  ? t("poStatusUnordered")
                  : poCellText(pOStatus) || "—";

  const colorClass =
    variant === "draft"
      ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
      : variant === "ordered"
        ? "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
        : variant === "received" || variant === "delivered"
          ? "bg-teal-100 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200"
          : variant === "partialDelivered"
            ? "bg-sky-100 text-sky-900 dark:bg-sky-950/50 dark:text-sky-200"
            : variant === "cancelled"
              ? "bg-rose-100 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
              : variant === "unordered"
                ? "bg-violet-100 text-violet-900 dark:bg-violet-950/40 dark:text-violet-200"
                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${colorClass}`}
    >
      {label}
    </span>
  );
};
