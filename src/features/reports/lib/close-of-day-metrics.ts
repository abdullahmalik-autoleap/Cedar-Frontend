import type {
  ArMovementResponse,
  BusinessSummaryResponse,
  DailyPaymentStatsResponse,
  OrdersAggregateResponse,
  PaymentListRecord,
  RepairOrderRow,
} from "../types/api-report-types";

export interface ReconciliationTotals {
  postedSales: number;
  cashiered: number;
  sentToAr: number;
  paidAgainstAr: number;
  expectedCashiered: number;
  variance: number;
}

export interface ReconciliationException {
  id: string;
  code: string;
  customerName: string;
  paymentMethod: string;
  amount: number;
  reason: "missing-code" | "non-positive-amount" | "unknown-method";
}

export interface ServiceWriterSegment {
  writerName: string;
  roCount: number;
  totalSales: number;
  averageRo: number;
}

export interface CloseOfDayMetrics {
  totals: ReconciliationTotals;
  postedRoCount: number;
  closeRatio: number;
  effectiveLaborRate: number;
  avgRoSales: number;
  avgRoProfit: number;
  paymentMethodBreakdown: Array<{ method: string; totalAmount: number; paymentCount: number }>;
  writerSegments: ServiceWriterSegment[];
  exceptions: ReconciliationException[];
}

function toAmount(value: number | undefined | null): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function safeRatio(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return numerator / denominator;
}

export function buildCloseOfDayMetrics(args: {
  ordersAggregate?: OrdersAggregateResponse;
  paymentStats?: DailyPaymentStatsResponse;
  paymentList: PaymentListRecord[];
  receivableList: PaymentListRecord[];
  arMovement?: ArMovementResponse;
  businessSummary?: BusinessSummaryResponse;
  repairOrders: RepairOrderRow[];
}): CloseOfDayMetrics {
  const postedSales = toAmount(args.ordersAggregate?.totalSales);
  const postedRoCount = Math.max(
    0,
    Math.round(toAmount(args.ordersAggregate?.totalOrders))
  );
  const cashiered = toAmount(args.paymentStats?.totalAmount);
  const sentToAr = toAmount(args.arMovement?.data?.sendToAr);
  const paidAgainstArFromLedger = toAmount(args.arMovement?.data?.paidAgaintsAr);
  const paidAgainstArFromPayments = args.receivableList.reduce(
    (sum, row) => sum + toAmount(row.amount),
    0
  );
  const paidAgainstAr = paidAgainstArFromLedger || paidAgainstArFromPayments;

  const expectedCashiered = postedSales - sentToAr + paidAgainstAr;
  const variance = cashiered - expectedCashiered;

  const paymentByMethod = new Map<string, { totalAmount: number; paymentCount: number }>();
  const exceptions: ReconciliationException[] = [];
  for (const row of args.paymentList) {
    const method = row.paymentMethod?.trim() || "Unknown";
    const amount = toAmount(row.amount);
    const bucket = paymentByMethod.get(method) ?? { totalAmount: 0, paymentCount: 0 };
    bucket.totalAmount += amount;
    bucket.paymentCount += 1;
    paymentByMethod.set(method, bucket);

    const code = row.code?.trim() || "—";
    if (!row.code?.trim()) {
      exceptions.push({
        id: row._id ?? `${code}-${row.paymentDate ?? ""}-${amount}`,
        code,
        customerName: row.customer?.displayName ?? row.customer?.fullName ?? "—",
        paymentMethod: method,
        amount,
        reason: "missing-code",
      });
    } else if (amount <= 0) {
      exceptions.push({
        id: row._id ?? `${code}-${row.paymentDate ?? ""}-${amount}`,
        code,
        customerName: row.customer?.displayName ?? row.customer?.fullName ?? "—",
        paymentMethod: method,
        amount,
        reason: "non-positive-amount",
      });
    } else if (method === "Unknown") {
      exceptions.push({
        id: row._id ?? `${code}-${row.paymentDate ?? ""}-${amount}`,
        code,
        customerName: row.customer?.displayName ?? row.customer?.fullName ?? "—",
        paymentMethod: method,
        amount,
        reason: "unknown-method",
      });
    }
  }

  const writerTotals = new Map<string, { roCount: number; totalSales: number }>();
  for (const row of args.repairOrders) {
    const writerName = row.serviceWriter?.name?.trim() || "Unassigned";
    const totalSales = toAmount(row.totalAmount);
    const writer = writerTotals.get(writerName) ?? { roCount: 0, totalSales: 0 };
    writer.roCount += 1;
    writer.totalSales += totalSales;
    writerTotals.set(writerName, writer);
  }

  const writerSegments: ServiceWriterSegment[] = Array.from(writerTotals.entries())
    .map(([writerName, writer]) => ({
      writerName,
      roCount: writer.roCount,
      totalSales: writer.totalSales,
      averageRo: safeRatio(writer.totalSales, writer.roCount),
    }))
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 8);

  const paymentMethodBreakdown = Array.from(paymentByMethod.entries())
    .map(([method, value]) => ({ method, ...value }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  return {
    totals: {
      postedSales,
      cashiered,
      sentToAr,
      paidAgainstAr,
      expectedCashiered,
      variance,
    },
    postedRoCount,
    closeRatio: toAmount(args.businessSummary?.summary?.revenueCloseRetio),
    effectiveLaborRate: toAmount(args.businessSummary?.labourProductivity?.effectiveLaborRate),
    avgRoSales: toAmount(args.businessSummary?.roAnalysis?.avgROSales),
    avgRoProfit: toAmount(args.businessSummary?.roAnalysis?.avgROProfit),
    paymentMethodBreakdown,
    writerSegments,
    exceptions: exceptions.slice(0, 10),
  };
}
