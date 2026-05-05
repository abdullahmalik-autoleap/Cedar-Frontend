import { differenceInCalendarDays, parseISO } from "date-fns";

import { generateHeadline, type HeadlineSummary } from "@/features/reports/lib/report-headline";
import type {
  DeferredServiceRow,
  DeferredServicesKpis,
  OrdersReportRecord,
  OrdersReportServiceRecord,
  ServiceCloseRatioRow,
} from "../types/api-report-types";

const MONEY_LEFT_WARN_PCT = 10;
const CLOSE_RATE_DROP_WARN = 3;

type ServiceDecision = "approved" | "deferred" | "declined";
type GroupBy = "service" | "advisor";

export interface DeferredAnomaly {
  kind: "money_left_rising" | "declined_rising" | "close_rate_drop" | "ro_close_rate_drop";
  detail: { current: number; prior: number; delta: number };
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function normalizeServiceDecision(status: string | undefined): ServiceDecision | null {
  const normalized = (status ?? "").toLowerCase();
  if (normalized.includes("declin")) return "declined";
  if (normalized.includes("defer")) return "deferred";
  if (normalized.includes("approv") || normalized.includes("authoriz") || normalized.includes("invoice")) return "approved";
  return null;
}

function serviceTotal(service: OrdersReportServiceRecord): number {
  if (typeof service.serviceTotal === "number") return asNumber(service.serviceTotal);
  return asNumber(service.serviceTotal?.total) || asNumber(service.serviceTotal?.grandTotal);
}

function orderTotal(order: OrdersReportRecord): number {
  return asNumber(order.total?.salesWithOutTax) || asNumber(order.total?.grandTotal) || asNumber(order.total?.grand);
}

function serviceLabel(service: OrdersReportServiceRecord): string {
  return service.title?.trim() || "Untitled service";
}

export function flattenDeferredServices(orders: OrdersReportRecord[]): DeferredServiceRow[] {
  const seenOrderIds = new Set<string>();
  return orders.flatMap((order) => {
    const orderId = order._id ?? "";
    return (order.services ?? []).flatMap((service) => {
      const decision = normalizeServiceDecision(service.serviceStatus);
      if (decision !== "declined" && decision !== "deferred") return [];
      const deferredDate = service.serviceStatusUpdatedAt ?? order.finalizeDate ?? order.invoiceDate ?? "";
      const ageDays = deferredDate ? Math.max(0, differenceInCalendarDays(new Date(), parseISO(deferredDate))) : 0;
      const includeOrderTotal = orderId.length > 0 && !seenOrderIds.has(orderId);
      if (includeOrderTotal) seenOrderIds.add(orderId);
      return [{
        orderId,
        serviceId: service._id ?? service.serviceId ?? "",
        roCode: order.code ?? "—",
        orderStatus: order.orderStatus ?? "—",
        serviceTitle: serviceLabel(service),
        serviceStatus: decision,
        serviceWriter: service.serviceWriter ?? order.serviceWriter ?? "Unassigned",
        category: service.category ?? service.itemType ?? "Uncategorized",
        serviceTotal: serviceTotal(service),
        orderTotal: includeOrderTotal ? orderTotal(order) : 0,
        deferredDate,
        deferredAgeDays: ageDays,
        shopName: order.shopName ?? "",
      }];
    });
  });
}

export function computeCloseRatio(orders: OrdersReportRecord[], groupBy: GroupBy): ServiceCloseRatioRow[] {
  const grouped = new Map<string, ServiceCloseRatioRow>();
  for (const order of orders) {
    for (const service of order.services ?? []) {
      const decision = normalizeServiceDecision(service.serviceStatus);
      if (!decision) continue;
      const key = groupBy === "service" ? serviceLabel(service) : (service.serviceWriter ?? order.serviceWriter ?? "Unassigned");
      const row = grouped.get(key) ?? {
        key,
        serviceTitle: key,
        serviceWriter: groupBy === "advisor" ? key : undefined,
        approvedCount: 0,
        approvedValue: 0,
        deferredCount: 0,
        deferredValue: 0,
        deferredPercentage: 0,
        declinedCount: 0,
        declinedValue: 0,
        declinedPercentage: 0,
        serviceCloseRatio: 0,
        totalCount: 0,
      };
      const total = serviceTotal(service);
      row.totalCount += 1;
      if (decision === "approved") {
        row.approvedCount += 1;
        row.approvedValue += total;
      } else if (decision === "deferred") {
        row.deferredCount += 1;
        row.deferredValue += total;
      } else {
        row.declinedCount += 1;
        row.declinedValue += total;
      }
      grouped.set(key, row);
    }
  }
  return Array.from(grouped.values())
    .map((row) => ({
      ...row,
      deferredPercentage: row.totalCount > 0 ? (row.deferredCount / row.totalCount) * 100 : 0,
      declinedPercentage: row.totalCount > 0 ? (row.declinedCount / row.totalCount) * 100 : 0,
      serviceCloseRatio: row.totalCount > 0 ? (row.approvedCount / row.totalCount) * 100 : 0,
    }))
    .sort((a, b) => a.serviceCloseRatio - b.serviceCloseRatio || b.declinedValue - a.declinedValue);
}

export function computeKpis(orders: OrdersReportRecord[]): DeferredServicesKpis {
  const deferredRows = flattenDeferredServices(orders);
  const declinedAmount = deferredRows.filter((row) => row.serviceStatus === "declined").reduce((sum, row) => sum + row.serviceTotal, 0);
  const deferredAmount = deferredRows.filter((row) => row.serviceStatus === "deferred").reduce((sum, row) => sum + row.serviceTotal, 0);

  let serviceTotalCount = 0;
  let serviceApprovedCount = 0;
  let roTotalCount = 0;
  let roApprovedCount = 0;
  for (const order of orders) {
    const decisions = (order.services ?? []).map((service) => normalizeServiceDecision(service.serviceStatus)).filter(Boolean) as ServiceDecision[];
    if (decisions.length === 0) continue;
    roTotalCount += 1;
    if (decisions.some((decision) => decision === "approved")) roApprovedCount += 1;
    serviceTotalCount += decisions.length;
    serviceApprovedCount += decisions.filter((decision) => decision === "approved").length;
  }

  return {
    moneyLeftOnTable: declinedAmount + deferredAmount,
    declinedAmount,
    deferredAmount,
    declinedAndDeferredCount: deferredRows.length,
    serviceCloseRate: serviceTotalCount > 0 ? (serviceApprovedCount / serviceTotalCount) * 100 : 0,
    roCloseRate: roTotalCount > 0 ? (roApprovedCount / roTotalCount) * 100 : 0,
    serviceSampleSize: serviceTotalCount,
    roSampleSize: roTotalCount,
  };
}

export function collectDeferredAnomalies(
  current: DeferredServicesKpis,
  prior: DeferredServicesKpis | undefined
): DeferredAnomaly[] {
  if (!prior) return [];
  const anomalies: DeferredAnomaly[] = [];
  if (prior.moneyLeftOnTable > 0) {
    const moneyLeftDelta = ((current.moneyLeftOnTable - prior.moneyLeftOnTable) / prior.moneyLeftOnTable) * 100;
    if (moneyLeftDelta >= MONEY_LEFT_WARN_PCT) {
      anomalies.push({ kind: "money_left_rising", detail: { current: current.moneyLeftOnTable, prior: prior.moneyLeftOnTable, delta: moneyLeftDelta } });
    }
    const declinedDelta = ((current.declinedAmount - prior.declinedAmount) / prior.declinedAmount) * 100;
    if (Number.isFinite(declinedDelta) && declinedDelta >= MONEY_LEFT_WARN_PCT) {
      anomalies.push({ kind: "declined_rising", detail: { current: current.declinedAmount, prior: prior.declinedAmount, delta: declinedDelta } });
    }
  }
  const closeRateDrop = prior.serviceCloseRate - current.serviceCloseRate;
  if (closeRateDrop >= CLOSE_RATE_DROP_WARN) {
    anomalies.push({ kind: "close_rate_drop", detail: { current: current.serviceCloseRate, prior: prior.serviceCloseRate, delta: closeRateDrop } });
  }
  const roCloseRateDrop = prior.roCloseRate - current.roCloseRate;
  if (roCloseRateDrop >= CLOSE_RATE_DROP_WARN) {
    anomalies.push({ kind: "ro_close_rate_drop", detail: { current: current.roCloseRate, prior: prior.roCloseRate, delta: roCloseRateDrop } });
  }
  return anomalies;
}

export function generateDeferredHeadline(
  current: DeferredServicesKpis,
  prior: DeferredServicesKpis | undefined,
  fallback: string
): HeadlineSummary {
  return generateHeadline(
    [
      { label: "Money left on the table", current: current.moneyLeftOnTable, prior: prior?.moneyLeftOnTable, positiveIsGood: false, actionHint: "Review the top declined services and assign follow-up calls." },
      { label: "Close rate", current: current.serviceCloseRate, prior: prior?.serviceCloseRate, actionHint: "Coach advisors on the most frequently deferred services." },
      { label: "Declined value", current: current.declinedAmount, prior: prior?.declinedAmount, positiveIsGood: false },
    ],
    fallback
  );
}
