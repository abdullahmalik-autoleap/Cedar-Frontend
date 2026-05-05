"use client";

import { buildPartsDemandMetrics } from "../lib/parts-demand-metrics";

interface UsePartsDemandUsageReportArgs {
  companyId: string | null;
  shopId: string | null;
  locationLoading: boolean;
  startIso: string;
  endIso: string;
}

export function usePartsDemandUsageReport(_args: UsePartsDemandUsageReportArgs) {
  const metrics = buildPartsDemandMetrics({
    stockRecords: [],
    coreRecords: [],
    purchaseRecords: [],
    returnRecords: [],
    movementStats: {},
  });

  return {
    metrics,
    isLoading: false,
    error: null,
    refetchAll: () => Promise.resolve(),
  };
}
