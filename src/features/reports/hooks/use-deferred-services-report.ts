"use client";

import { useReportsRange } from "./use-reports-range";
import {
  collectDeferredAnomalies,
  computeCloseRatio,
  computeKpis,
  flattenDeferredServices,
  generateDeferredHeadline,
} from "../lib/deferred-services-metrics";

const MOCK_QUERY = {
  data: undefined,
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => Promise.resolve({ data: undefined }),
  isSuccess: true,
  isFetching: false,
};

export function useDeferredServicesReport(
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean,
  headlineFallback: string
) {
  useReportsRange();

  const deferredRows = flattenDeferredServices([]);
  const closeByService = computeCloseRatio([], "service");
  const closeByAdvisor = computeCloseRatio([], "advisor");
  const currentKpis = computeKpis([]);
  const priorKpis = undefined;
  const anomalies = collectDeferredAnomalies(currentKpis, priorKpis);
  const headline = generateDeferredHeadline(currentKpis, priorKpis, headlineFallback);

  return {
    currentQuery: MOCK_QUERY,
    priorQuery: MOCK_QUERY,
    deferredRows,
    closeByService,
    closeByAdvisor,
    currentKpis,
    priorKpis,
    anomalies,
    headline,
  };
}
