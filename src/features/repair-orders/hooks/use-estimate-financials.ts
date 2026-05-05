"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { getEstimateById, getOrderCreditMemos, getOrderPayments } from "../lib/mock-api";
import type {
  CreditMemoRecord,
  RepairOrderFinancialSnapshot,
  RepairOrderPaymentRecord,
} from "../lib/mock-types";
import { repairOrderKeys } from "../lib/mock-query-keys";

interface UseEstimateFinancialsArgs {
  estimateId: string | null;
  companyId: string | null;
  shopId: string | null;
  enabled?: boolean;
}

interface RepairOrderProfitabilitySummary {
  revenue: number;
  cost: number;
  grossProfit: number;
  grossMarginPercent: number;
}

interface RepairOrderAuthorizationSummary {
  totalServices: number;
  authorizedServices: number;
  pendingServices: number;
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function calculateProfitability(
  estimate: RepairOrderFinancialSnapshot | null
): RepairOrderProfitabilitySummary {
  const revenue = toNumber(estimate?.total?.total);
  const cost =
    toNumber(estimate?.totalCost?.part) +
    toNumber(estimate?.totalCost?.labor) +
    toNumber(estimate?.totalCost?.tire) +
    toNumber(estimate?.totalCost?.other) +
    toNumber(estimate?.totalCost?.sublet) +
    toNumber(estimate?.totalCost?.hazmatFee) +
    toNumber(estimate?.totalCost?.tireStorage) +
    toNumber(estimate?.totalCost?.passThroughTax);
  const grossProfit = revenue - cost;
  const grossMarginPercent = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

  return { revenue, cost, grossProfit, grossMarginPercent };
}

function calculateAuthorizationSummary(
  estimate: RepairOrderFinancialSnapshot | null
): RepairOrderAuthorizationSummary {
  const services = estimate?.services ?? [];
  const authorizedServices = services.filter((service) => service.authorized === true).length;
  return {
    totalServices: services.length,
    authorizedServices,
    pendingServices: Math.max(services.length - authorizedServices, 0),
  };
}

export function useEstimateFinancials({
  estimateId,
  companyId,
  shopId,
  enabled = true,
}: UseEstimateFinancialsArgs) {
  const estimateQuery = useQuery({
    queryKey: repairOrderKeys.financials(estimateId ?? "", companyId, shopId),
    queryFn: async (): Promise<RepairOrderFinancialSnapshot | null> => {
      if (!estimateId) return null;
      const response = await getEstimateById(estimateId, companyId, shopId);
      return response as RepairOrderFinancialSnapshot;
    },
    enabled: enabled && estimateId != null,
    staleTime: 30_000,
  });

  const paymentsQuery = useQuery({
    queryKey: repairOrderKeys.payments(estimateId ?? "", companyId, shopId),
    queryFn: async (): Promise<RepairOrderPaymentRecord[]> => {
      if (!estimateId) return [];
      return getOrderPayments(estimateId, companyId, shopId);
    },
    enabled: enabled && estimateId != null,
    staleTime: 30_000,
  });

  const creditMemosQuery = useQuery({
    queryKey: repairOrderKeys.creditMemos(estimateId ?? "", companyId, shopId),
    queryFn: async (): Promise<CreditMemoRecord[]> => {
      if (!estimateId) return [];
      return getOrderCreditMemos(estimateId, companyId, shopId);
    },
    enabled: enabled && estimateId != null,
    staleTime: 30_000,
  });

  const profitability = useMemo(
    () => calculateProfitability(estimateQuery.data ?? null),
    [estimateQuery.data]
  );
  const authorizationSummary = useMemo(
    () => calculateAuthorizationSummary(estimateQuery.data ?? null),
    [estimateQuery.data]
  );

  return {
    estimate: estimateQuery.data ?? null,
    payments: paymentsQuery.data ?? [],
    creditMemos: creditMemosQuery.data ?? [],
    profitability,
    authorizationSummary,
    isLoading:
      estimateQuery.isLoading || paymentsQuery.isLoading || creditMemosQuery.isLoading,
    isError: estimateQuery.isError || paymentsQuery.isError || creditMemosQuery.isError,
    refetch: () =>
      Promise.all([
        estimateQuery.refetch(),
        paymentsQuery.refetch(),
        creditMemosQuery.refetch(),
      ]),
  };
}
