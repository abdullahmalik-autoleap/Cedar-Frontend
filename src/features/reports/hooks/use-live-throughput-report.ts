"use client";

import { buildWorkboardThroughputMetrics } from "../lib/live-throughput-metrics";

export function useLiveThroughputReport(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  const metrics = buildWorkboardThroughputMetrics([], [], []);

  return {
    metrics,
    isLoading: false,
    error: null,
    refetchAll: () => Promise.resolve(),
  };
}
