import type { BusinessSummaryResponse } from "../types/api-report-types";

const RATIO_DELTA_WARN = 0.08;
const AR_RELATIVE_WARN = 0.05;
const ARO_DROP_WARN = 0.1;
const MISSED_REVENUE_WARN = 0.15;
const LABOR_MARGIN_DROP_WARN = 5;
const CAR_COUNT_DROP_WARN = 0.15;

export type BusinessSummaryAnomalyKind =
  | "revenue_close_ratio_down"
  | "hours_close_ratio_down"
  | "ar_balance_increase"
  | "aro_drop"
  | "missed_revenue_high"
  | "labor_margin_drop"
  | "car_count_drop";

export interface BusinessSummaryAnomaly {
  kind: BusinessSummaryAnomalyKind;
  /** Human-facing detail for i18n interpolation */
  detail: { current?: number; prior?: number; delta?: number };
}

function num(v: unknown): number | undefined {
  return typeof v === "number" && !Number.isNaN(v) ? v : undefined;
}

function arBalances(payment: Record<string, unknown> | undefined): {
  start?: number;
  end?: number;
} {
  if (!payment) return {};
  return {
    start: num(payment.startingBalance),
    end: num(payment.endingBalance),
  };
}

/**
 * Rule-based flags comparing current period to prior Business Summary (same filters).
 */
export function collectBusinessSummaryAnomalies(
  current: BusinessSummaryResponse,
  prior: BusinessSummaryResponse | undefined
): BusinessSummaryAnomaly[] {
  const out: BusinessSummaryAnomaly[] = [];
  if (!prior) return out;

  const cRev = current.summary?.revenueCloseRetio;
  const pRev = prior.summary?.revenueCloseRetio;
  if (cRev != null && pRev != null && pRev - cRev >= RATIO_DELTA_WARN) {
    out.push({
      kind: "revenue_close_ratio_down",
      detail: { current: cRev, prior: pRev, delta: pRev - cRev },
    });
  }

  const cH = current.summary?.hoursCloseRatio;
  const pH = prior.summary?.hoursCloseRatio;
  if (cH != null && pH != null && pH - cH >= RATIO_DELTA_WARN) {
    out.push({
      kind: "hours_close_ratio_down",
      detail: { current: cH, prior: pH, delta: pH - cH },
    });
  }

  const cPf = current.paymentAndFinalizations as Record<string, unknown> | undefined;
  const pPf = prior.paymentAndFinalizations as Record<string, unknown> | undefined;
  const cAr = arBalances(cPf);
  const pAr = arBalances(pPf);
  if (
    cAr.start != null &&
    cAr.end != null &&
    pAr.end != null &&
    pAr.end > 0 &&
    cAr.end > pAr.end * (1 + AR_RELATIVE_WARN)
  ) {
    out.push({
      kind: "ar_balance_increase",
      detail: { current: cAr.end, prior: pAr.end, delta: cAr.end - pAr.end },
    });
  }

  const cAro = current.roAnalysis?.avgROSales;
  const pAro = prior.roAnalysis?.avgROSales;
  if (cAro != null && pAro != null && pAro > 0) {
    const dropRatio = (pAro - cAro) / pAro;
    if (dropRatio >= ARO_DROP_WARN) {
      out.push({
        kind: "aro_drop",
        detail: { current: cAro, prior: pAro, delta: pAro - cAro },
      });
    }
  }

  const salesExclTax = current.summary?.salesWithOutTax;
  const missedRevenue = current.summary?.missedRevenue;
  if (salesExclTax != null && missedRevenue != null && salesExclTax > 0) {
    const missedRatio = missedRevenue / salesExclTax;
    if (missedRatio >= MISSED_REVENUE_WARN) {
      out.push({
        kind: "missed_revenue_high",
        detail: { current: missedRevenue, prior: salesExclTax, delta: missedRatio },
      });
    }
  }

  const cLaborMargin = current.profitabilitySummary?.labor?.profitPercentage;
  const pLaborMargin = prior.profitabilitySummary?.labor?.profitPercentage;
  if (cLaborMargin != null && pLaborMargin != null && pLaborMargin - cLaborMargin >= LABOR_MARGIN_DROP_WARN) {
    out.push({
      kind: "labor_margin_drop",
      detail: { current: cLaborMargin, prior: pLaborMargin, delta: pLaborMargin - cLaborMargin },
    });
  }

  const cCars = current.roAnalysis?.finalizeROs;
  const pCars = prior.roAnalysis?.finalizeROs;
  if (cCars != null && pCars != null && pCars > 0) {
    const dropRatio = (pCars - cCars) / pCars;
    if (dropRatio >= CAR_COUNT_DROP_WARN) {
      out.push({
        kind: "car_count_drop",
        detail: { current: cCars, prior: pCars, delta: pCars - cCars },
      });
    }
  }

  return out;
}
