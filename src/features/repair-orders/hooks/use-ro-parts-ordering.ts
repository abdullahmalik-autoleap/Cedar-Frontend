"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  extractPartsTechPurchaseOrders,
  type ExtractPartsTechPurchaseOrdersResult,
} from "@/features/accounts-payable/lib/extract-partstech-pos";
import { purchaseOrderDetailFromPartsTechEstimate } from "@/features/accounts-payable/lib/partstech-po-detail-from-estimate";
import { getEstimateById } from "../lib/mock-api";
import type {
  EstimateOrderListRecord,
  OnlinePurchaseOrderRow,
  PurchaseOrderDetail,
} from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";

interface UseRoPartsOrderingArgs {
  estimateId: string | null;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

interface RoPartsOrderingData {
  poRows: OnlinePurchaseOrderRow[];
  poDetails: Map<string, PurchaseOrderDetail>;
  poCount: number;
  totalOrderedValue: number;
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function buildPartsOrderingData(
  estimate: EstimateOrderListRecord | null
): RoPartsOrderingData {
  if (!estimate) {
    return {
      poRows: [],
      poDetails: new Map<string, PurchaseOrderDetail>(),
      poCount: 0,
      totalOrderedValue: 0,
    };
  }

  const extracted: ExtractPartsTechPurchaseOrdersResult =
    extractPartsTechPurchaseOrders([estimate]);
  const poDetails = new Map<string, PurchaseOrderDetail>();

  for (const po of extracted.rows) {
    const detail = purchaseOrderDetailFromPartsTechEstimate(estimate, po._id);
    if (detail) {
      poDetails.set(po._id, detail);
    }
  }

  const totalOrderedValue = extracted.rows.reduce(
    (sum, row) => sum + toNumber(row.totalAmount),
    0
  );

  return {
    poRows: extracted.rows,
    poDetails,
    poCount: extracted.rows.length,
    totalOrderedValue,
  };
}

export function useRoPartsOrdering({
  estimateId,
  companyId,
  shopId,
  enabled = true,
}: UseRoPartsOrderingArgs) {
  const estimateQuery = useQuery({
    queryKey: repairOrderKeys.financials(estimateId ?? "", companyId, shopId),
    queryFn: async (): Promise<EstimateOrderListRecord | null> => {
      if (!estimateId) return null;
      return getEstimateById(estimateId, companyId, shopId);
    },
    enabled: enabled && estimateId != null,
    staleTime: 30_000,
  });

  const derived = useMemo(
    () => buildPartsOrderingData(estimateQuery.data ?? null),
    [estimateQuery.data]
  );

  return {
    estimate: estimateQuery.data ?? null,
    ...derived,
    isLoading: estimateQuery.isLoading,
    isError: estimateQuery.isError,
    refetch: estimateQuery.refetch,
  };
}
