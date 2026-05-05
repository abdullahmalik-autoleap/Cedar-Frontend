"use client";

import { useMemo } from "react";

import { useLocation } from "@/shared/providers/location-provider";

import { useBusinessSummaryReport } from "./use-business-summary-reports";
import { useReportsRange } from "./use-reports-range";
import { getPriorReportsRange } from "../lib/reports-period";

interface ReportsDateRangeBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
}

const MOCK_QUERY = {
  data: undefined,
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => Promise.resolve({ data: undefined }),
  isSuccess: true,
  isFetching: false,
};

export const useReportingDashboard = () => {
  const { startIso, endIso } = useReportsRange();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();

  const reportsBody = useMemo((): ReportsDateRangeBody | null => {
    if (!selectedShopId) return null;
    return { startDate: startIso, endDate: endIso, shopIds: [selectedShopId] };
  }, [endIso, selectedShopId, startIso]);

  const priorRange = useMemo(() => getPriorReportsRange(startIso, endIso), [endIso, startIso]);
  const priorReportsBody = useMemo((): ReportsDateRangeBody | null => {
    if (!selectedShopId) return null;
    return {
      startDate: priorRange?.startDate ?? startIso,
      endDate: priorRange?.endDate ?? endIso,
      shopIds: [selectedShopId],
    };
  }, [endIso, priorRange?.endDate, priorRange?.startDate, selectedShopId, startIso]);

  const businessQ = useBusinessSummaryReport(
    reportsBody,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );
  const priorBusinessQ = useBusinessSummaryReport(
    priorReportsBody,
    selectedCompanyId,
    selectedShopId,
    locationLoading
  );

  return {
    selectedShopId,
    locationLoading,
    businessQ,
    priorBusinessQ,
    keyIndicatorsQ: MOCK_QUERY,
    salesTrendQ: MOCK_QUERY,
    profitabilityQ: MOCK_QUERY,
  };
};
