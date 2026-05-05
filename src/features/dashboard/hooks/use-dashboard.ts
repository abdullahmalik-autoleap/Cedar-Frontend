"use client";

// ── Inline types (previously from the API layer) ─────────────────

interface DashboardDateRangeBody {
  fromDate: string;
  toDate: string;
  [key: string]: unknown;
}

interface GetTechWithoutActualSummaryBody extends DashboardDateRangeBody {
  [key: string]: unknown;
}

interface ProfitabilityStatsParams {
  fromDate?: string;
  toDate?: string;
  [key: string]: unknown;
}

// ── Static stub return (no backend) ──────────────────────────────

const IDLE_QUERY = { data: undefined, isLoading: false, error: null } as const;

export function useDashboardKeyIndicators(
  _body: DashboardDateRangeBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardSalesTrend(
  _body: DashboardDateRangeBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardReviewSurveys(
  _body: DashboardDateRangeBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardTechSummary(
  _body: DashboardDateRangeBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardTechWithoutActual(
  _body: GetTechWithoutActualSummaryBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardInvoiceAging(
  _body: DashboardDateRangeBody | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}

export function useDashboardProfitabilityStats(
  _params: ProfitabilityStatsParams | null,
  _companyId: string | null,
  _shopId: string | null,
  _locationLoading: boolean
) {
  return IDLE_QUERY;
}
