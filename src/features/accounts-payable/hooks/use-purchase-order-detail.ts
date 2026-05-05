"use client";

import { useMemo } from "react";

import {
  purchaseOrderDetailFromPartsTechEstimate,
  resolvePartsTechEstimateId,
} from "@/features/accounts-payable/lib/partstech-po-detail-from-estimate";
import type {
  PurchaseOrderActivityLogEntry,
  PurchaseOrderDetail,
  PurchaseOrderPayment,
} from "@/features/accounts-payable/types";

/** Screen maps this to a translated "not found on repair order" message. */
export const PURCHASE_ORDER_DETAIL_PARTSTECH_NOT_FOUND =
  "PURCHASE_ORDER_DETAIL_PARTSTECH_NOT_FOUND" as const;

export function usePurchaseOrderDetail(
  purchaseOrderId: string,
  partsTechEstimateIdFromUrl: string | null,
  _selectedCompanyId: string | null,
  _selectedShopId: string | null,
  _locationLoading: boolean
) {
  const resolvedEstimateId = useMemo(
    () => resolvePartsTechEstimateId(purchaseOrderId, partsTechEstimateIdFromUrl),
    [purchaseOrderId, partsTechEstimateIdFromUrl]
  );
  const usePartsTechPath = resolvedEstimateId != null;

  const detail: PurchaseOrderDetail | null = null;
  const payments: PurchaseOrderPayment[] = [];
  const activity: PurchaseOrderActivityLogEntry[] = [];

  const detailError = usePartsTechPath
    ? PURCHASE_ORDER_DETAIL_PARTSTECH_NOT_FOUND
    : null;

  return {
    detail,
    payments,
    activity,
    detailLoading: false,
    detailFetching: false,
    paymentsLoading: false,
    activityLoading: false,
    detailError,
    refetchDetail: () => Promise.resolve(),
    ready: true,
  };
}
