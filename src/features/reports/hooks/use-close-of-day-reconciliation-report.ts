"use client";

import { buildCloseOfDayMetrics } from "../lib/close-of-day-metrics";

interface UseCloseOfDayReconciliationReportArgs {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  startIso: string;
  endIso: string;
  dateType: string;
}

export function useCloseOfDayReconciliationReport(
  _args: UseCloseOfDayReconciliationReportArgs
) {
  const metrics = buildCloseOfDayMetrics({
    ordersAggregate: undefined,
    paymentStats: undefined,
    paymentList: [],
    receivableList: [],
    arMovement: undefined,
    businessSummary: undefined,
    repairOrders: [],
  });

  return {
    metrics,
    isLoading: false,
    error: null,
    refetchAll: () => Promise.resolve(),
  };
}
