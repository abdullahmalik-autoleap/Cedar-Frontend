"use client";

import { useTranslations } from "next-intl";

import { TRANSFER_STATUS_VARIANT } from "@/features/inventory/lib/inventory-constants";
import type { TransferStatus } from "@/features/inventory/types";

interface TransferStatusBadgeProps {
  status: string;
}

const STATUS_KEY_MAP: Record<string, string> = {
  draft: "transferStatusDraft",
  approved: "transferStatusApproved",
  delivered: "transferStatusDelivered",
  cancelled: "transferStatusCancelled",
};

export const TransferStatusBadge = ({ status }: TransferStatusBadgeProps) => {
  const t = useTranslations("inventory");
  const normalized = status.toLowerCase() as TransferStatus;
  const variant =
    TRANSFER_STATUS_VARIANT[normalized] ?? TRANSFER_STATUS_VARIANT.draft;
  const labelKey = STATUS_KEY_MAP[normalized];
  const label = labelKey ? t(labelKey) : status;

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${variant}`}
    >
      {label}
    </span>
  );
};
