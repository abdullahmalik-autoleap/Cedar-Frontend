import type {
  WorkboardCountItem,
  WorkboardOrderCard,
  WorkboardWorkflowWithOrders,
  WorkflowColumn,
} from "../types/api-report-types";

export interface ThroughputStageRow {
  columnId: string;
  columnName: string;
  order: number;
  isInactive: boolean;
  isReceivables: boolean;
  configuredAgingDays: number;
  cardCount: number;
  totalAmount: number;
  totalBillableHours: number;
  avgAgeHours: number;
  maxAgeHours: number;
  techFlagCount: number;
  officeFlagCount: number;
  flagPressure: number;
  approvedCount: number;
  pendingCount: number;
  declinedCount: number;
  approvedAmount: number;
  pendingAmount: number;
  declinedAmount: number;
}

export interface ThroughputSummary {
  cars: number;
  writtenAmount: number;
  billableHours: number;
  avgStageAgeHours: number;
  approvedAmount: number;
  declinedAmount: number;
  inProgressAmount: number;
  approvedNotStartedAmount: number;
  pendingAmount: number;
  postedAmount: number;
  projectedPostedAmount: number;
}

export interface ThroughputWriterMetric {
  writerName: string;
  writtenAmount: number;
  approvedAmount: number;
  closeRatio: number;
  pendingApprovalLagHours: number;
}

export interface ThroughputTechLagMetric {
  techName: string;
  approvedNotStartedCount: number;
  avgStartLagHours: number;
}

export interface ThroughputStuckOrder {
  orderId: string;
  code: string;
  customerName: string;
  amount: number;
  ageHours: number;
  reason: "pending-approval" | "approved-not-started";
}

export interface ThroughputMetrics {
  stages: ThroughputStageRow[];
  summary: ThroughputSummary;
  writerMetrics: ThroughputWriterMetric[];
  techLagMetrics: ThroughputTechLagMetric[];
  stuckOrders: ThroughputStuckOrder[];
}

function asLower(value: string | undefined | null): string {
  return value?.toLowerCase().trim() ?? "";
}

function toAmount(value: number | undefined | null): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function safeRatio(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return numerator / denominator;
}

function safeAverage(total: number, count: number): number {
  return count > 0 ? total / count : 0;
}

function isApproved(order: WorkboardOrderCard): boolean {
  const auth = asLower(order.authorizationStatus);
  return auth.includes("approved") || auth.includes("partial");
}

function isDeclined(order: WorkboardOrderCard): boolean {
  return asLower(order.authorizationStatus).includes("declined");
}

function isPendingApproval(order: WorkboardOrderCard): boolean {
  const auth = asLower(order.authorizationStatus);
  return auth.includes("pending") || auth.includes("unapproved");
}

function isInProgress(order: WorkboardOrderCard): boolean {
  const workflowName = asLower(order.workFlowStatus?.name);
  const serviceProgress = order.services.some((service) => asLower(service.tech?.workStatus).includes("progress"));
  return workflowName.includes("progress") || serviceProgress;
}

function isPosted(order: WorkboardOrderCard): boolean {
  return Boolean(order.isFinalized);
}

function getAgeHours(order: WorkboardOrderCard, nowMs: number): number {
  const rawDate = order.workFlowDate ?? order.finalizeDate;
  if (!rawDate) return 0;
  const dateMs = new Date(rawDate).getTime();
  if (!Number.isFinite(dateMs)) return 0;
  return Math.max(0, (nowMs - dateMs) / (1000 * 60 * 60));
}

function hasTechFlag(order: WorkboardOrderCard): boolean {
  return order.services.some((service) => service.isTechFlag);
}

function hasOfficeFlag(order: WorkboardOrderCard): boolean {
  return order.services.some((service) => service.isOfficeFlag);
}

export function buildWorkboardThroughputMetrics(
  columns: WorkflowColumn[],
  workflows: WorkboardWorkflowWithOrders[],
  counts: WorkboardCountItem[]
): ThroughputMetrics {
  const nowMs = Date.now();
  const orderedColumns = [...columns].sort((a, b) => a.order - b.order);
  const workflowById = new Map(workflows.map((workflow) => [workflow._id, workflow]));
  const countsById = new Map(counts.map((item) => [item._id, item]));

  const stages: ThroughputStageRow[] = orderedColumns.map((column) => {
    const ordersInColumn = workflowById.get(column._id)?.orders ?? [];
    const countItem = countsById.get(column._id);

    let totalAmount = 0;
    let totalBillableHours = 0;
    let ageHoursSum = 0;
    let maxAgeHours = 0;
    let approvedCount = 0;
    let pendingCount = 0;
    let declinedCount = 0;
    let approvedAmount = 0;
    let pendingAmount = 0;
    let declinedAmount = 0;
    let techFlagCount = 0;
    let officeFlagCount = 0;

    for (const order of ordersInColumn) {
      const amount = toAmount(order.total);
      const ageHours = getAgeHours(order, nowMs);
      totalAmount += amount;
      totalBillableHours += toAmount(order.billableHours);
      ageHoursSum += ageHours;
      maxAgeHours = Math.max(maxAgeHours, ageHours);

      if (isApproved(order)) {
        approvedCount += 1;
        approvedAmount += amount;
      }
      if (isPendingApproval(order)) {
        pendingCount += 1;
        pendingAmount += amount;
      }
      if (isDeclined(order)) {
        declinedCount += 1;
        declinedAmount += amount;
      }
      if (hasTechFlag(order)) techFlagCount += 1;
      if (hasOfficeFlag(order)) officeFlagCount += 1;
    }

    const cardCount = countItem?.totalCount ?? ordersInColumn.length;
    const countedTechFlags = countItem?.techFlagCount ?? techFlagCount;
    const countedOfficeFlags = countItem?.officeFlagCount ?? officeFlagCount;

    return {
      columnId: column._id,
      columnName: column.name,
      order: column.order,
      isInactive: column.isInActive,
      isReceivables: column.receivables,
      configuredAgingDays: toAmount(column.aging),
      cardCount,
      totalAmount,
      totalBillableHours,
      avgAgeHours: safeAverage(ageHoursSum, ordersInColumn.length),
      maxAgeHours,
      techFlagCount: countedTechFlags,
      officeFlagCount: countedOfficeFlags,
      flagPressure: safeRatio(countedTechFlags + countedOfficeFlags, cardCount),
      approvedCount,
      pendingCount,
      declinedCount,
      approvedAmount,
      pendingAmount,
      declinedAmount,
    };
  });

  const allOrders = workflows.flatMap((workflow) => workflow.orders ?? []);
  const summary: ThroughputSummary = {
    cars: 0,
    writtenAmount: 0,
    billableHours: 0,
    avgStageAgeHours: safeAverage(
      stages.reduce((sum, stage) => sum + stage.avgAgeHours * stage.cardCount, 0),
      stages.reduce((sum, stage) => sum + stage.cardCount, 0)
    ),
    approvedAmount: 0,
    declinedAmount: 0,
    inProgressAmount: 0,
    approvedNotStartedAmount: 0,
    pendingAmount: 0,
    postedAmount: 0,
    projectedPostedAmount: 0,
  };

  const writerAccumulator = new Map<
    string,
    { writtenAmount: number; approvedAmount: number; pendingLagTotalHours: number; pendingLagCount: number }
  >();
  const techAccumulator = new Map<string, { lagTotalHours: number; count: number }>();
  const stuckOrders: ThroughputStuckOrder[] = [];

  for (const order of allOrders) {
    const amount = toAmount(order.total);
    const ageHours = getAgeHours(order, nowMs);
    const approved = isApproved(order);
    const declined = isDeclined(order);
    const pendingApproval = isPendingApproval(order);
    const inProgress = isInProgress(order);
    const posted = isPosted(order);
    const approvedNotStarted = approved && !inProgress && !posted;

    summary.cars += 1;
    summary.writtenAmount += amount;
    summary.billableHours += toAmount(order.billableHours);
    if (approved) summary.approvedAmount += amount;
    if (declined) summary.declinedAmount += amount;
    if (pendingApproval) summary.pendingAmount += amount;
    if (inProgress && !posted) summary.inProgressAmount += amount;
    if (approvedNotStarted) summary.approvedNotStartedAmount += amount;
    if (posted) summary.postedAmount += amount;

    const writerName = order.serviceWriter?.name?.trim() || "Unassigned";
    const writer = writerAccumulator.get(writerName) ?? {
      writtenAmount: 0,
      approvedAmount: 0,
      pendingLagTotalHours: 0,
      pendingLagCount: 0,
    };
    writer.writtenAmount += amount;
    if (approved) writer.approvedAmount += amount;
    if (pendingApproval) {
      writer.pendingLagTotalHours += ageHours;
      writer.pendingLagCount += 1;
    }
    writerAccumulator.set(writerName, writer);

    if (approvedNotStarted) {
      const techNames = new Set(
        order.services
          .map((service) => service.tech?.name?.trim())
          .filter((name): name is string => Boolean(name && name.length > 0))
      );
      if (techNames.size === 0) techNames.add("Unassigned");
      for (const techName of techNames) {
        const tech = techAccumulator.get(techName) ?? { lagTotalHours: 0, count: 0 };
        tech.lagTotalHours += ageHours;
        tech.count += 1;
        techAccumulator.set(techName, tech);
      }
    }

    if (pendingApproval || approvedNotStarted) {
      stuckOrders.push({
        orderId: order.orderId,
        code: order.code,
        customerName: order.customer.displayName || order.customer.fullName || "—",
        amount,
        ageHours,
        reason: pendingApproval ? "pending-approval" : "approved-not-started",
      });
    }
  }

  summary.projectedPostedAmount =
    summary.postedAmount +
    summary.inProgressAmount +
    summary.approvedNotStartedAmount * 0.7 +
    summary.pendingAmount * 0.35;

  const writerMetrics: ThroughputWriterMetric[] = Array.from(writerAccumulator.entries())
    .map(([writerName, item]) => ({
      writerName,
      writtenAmount: item.writtenAmount,
      approvedAmount: item.approvedAmount,
      closeRatio: safeRatio(item.approvedAmount, item.writtenAmount),
      pendingApprovalLagHours: safeAverage(item.pendingLagTotalHours, item.pendingLagCount),
    }))
    .sort((a, b) => b.writtenAmount - a.writtenAmount)
    .slice(0, 8);

  const techLagMetrics: ThroughputTechLagMetric[] = Array.from(techAccumulator.entries())
    .map(([techName, item]) => ({
      techName,
      approvedNotStartedCount: item.count,
      avgStartLagHours: safeAverage(item.lagTotalHours, item.count),
    }))
    .sort((a, b) => b.avgStartLagHours - a.avgStartLagHours)
    .slice(0, 8);

  const sortedStuckOrders = stuckOrders.sort((a, b) => b.ageHours - a.ageHours).slice(0, 10);

  return {
    stages,
    summary,
    writerMetrics,
    techLagMetrics,
    stuckOrders: sortedStuckOrders,
  };
}
