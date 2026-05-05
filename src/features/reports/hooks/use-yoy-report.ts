"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { useLocation } from "@/shared/providers/location-provider";

import { getSamePeriodPriorYear } from "../lib/reports-period";
import {
  formatYoyPriorPeriodLabel,
  generateYoyBuckets,
  type YoyGranularity,
} from "../lib/yoy-period-buckets";
import { useYoyRange } from "./use-yoy-range";

export function useYoyReport() {
  const searchParams = useSearchParams();
  const _dateType = searchParams.get("dateType") ?? "finalizeDate";
  const _useWorkedHours = searchParams.get("yoyLaborMode") === "worked";

  const { granularity, fromIso, toIso, setRange } = useYoyRange();
  const { selectedShopId, loading: locationLoading } = useLocation();

  const buckets = useMemo(
    () => generateYoyBuckets(fromIso, toIso, granularity),
    [fromIso, granularity, toIso],
  );

  const priorRanges = useMemo(
    () => buckets.map((b) => getSamePeriodPriorYear(b.startDate, b.endDate)),
    [buckets],
  );

  const periodPairLabels = useMemo(
    () =>
      buckets.map((b, i) => ({
        current: b.label,
        prior: priorRanges[i]
          ? formatYoyPriorPeriodLabel(priorRanges[i]!.startDate, granularity)
          : "—",
      })),
    [buckets, granularity, priorRanges],
  );

  const emptyValues = useMemo(() => buckets.map(() => 0), [buckets]);

  const salesChart = useMemo(
    () => ({ current: emptyValues, prior: emptyValues, periodPairLabels }),
    [emptyValues, periodPairLabels],
  );

  const carChart = useMemo(
    () => ({ current: emptyValues, prior: emptyValues, periodPairLabels }),
    [emptyValues, periodPairLabels],
  );

  const profitChart = useMemo(
    () => ({ current: emptyValues, prior: emptyValues, periodPairLabels }),
    [emptyValues, periodPairLabels],
  );

  const tireChart = useMemo(
    () => ({ current: emptyValues, prior: emptyValues, periodPairLabels }),
    [emptyValues, periodPairLabels],
  );

  return {
    granularity: granularity as YoyGranularity,
    fromIso,
    toIso,
    setRange,
    startIso: fromIso,
    endIso: toIso,
    selectedShopId,
    locationLoading,
    buckets,
    salesChart,
    carChart,
    profitChart,
    tireChart,
    salesTotalCur: 0,
    salesTotalPrior: 0,
    carsTotalCur: 0,
    carsTotalPrior: 0,
    profitTotalCur: 0,
    profitTotalPrior: 0,
    tireTotalCur: 0,
    tireTotalPrior: 0,
    marginPctCur: undefined,
    marginPctPrior: undefined,
    isLoading: false,
    isFetching: false,
    isError: false,
    loadedCount: 0,
    totalCount: buckets.length,
  };
}
