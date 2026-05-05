import type { InventoryCoreRecord, InventoryStockRecord } from "@/features/inventory/types";
import type { ApMovementRecord, ApMovementStatsResponse } from "../types/api-report-types";

export interface PartsDemandKpis {
  specialOrderRate: number;
  rushOrderRate: number;
  returnRate: number;
  coreRecoveryRate: number;
  grossProfitDrag: number;
  stockoutCandidates: number;
  deadStockCandidates: number;
}

export interface PartsCategoryUsage {
  category: string;
  demandUnits: number;
}

export interface VendorReliability {
  supplierName: string;
  purchasedQty: number;
  returnedQty: number;
  fillRate: number;
}

export interface StockCandidate {
  code: string;
  title: string;
  quantity: number;
  value: number;
}

export interface PartsDemandMetrics {
  kpis: PartsDemandKpis;
  categoryUsage: PartsCategoryUsage[];
  vendorReliability: VendorReliability[];
  deadStock: StockCandidate[];
  stockouts: StockCandidate[];
  movementStats: ApMovementStatsResponse;
}

function toAmount(value: number | undefined | null): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function safeRatio(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return numerator / denominator;
}

function qtyFromApRow(row: ApMovementRecord): number {
  return toAmount(row.quantity);
}

export function buildPartsDemandMetrics(args: {
  stockRecords: InventoryStockRecord[];
  coreRecords: InventoryCoreRecord[];
  purchaseRecords: ApMovementRecord[];
  returnRecords: ApMovementRecord[];
  movementStats: ApMovementStatsResponse;
}): PartsDemandMetrics {
  const itemsWithOrders = args.stockRecords.filter((row) => toAmount(row.countOrdered) > 0);
  const specialOrderCount = itemsWithOrders.filter((row) => toAmount(row.countInHand) <= 0).length;

  const rushOrderCount = args.stockRecords.filter(
    (row) => toAmount(row.countTransit) > 0 && toAmount(row.countInHand) < toAmount(row.restockLevel)
  ).length;

  const purchaseQty = args.purchaseRecords.reduce((sum, row) => sum + qtyFromApRow(row), 0);
  const returnQty = args.returnRecords.reduce((sum, row) => sum + qtyFromApRow(row), 0);

  const recoveredCoreCount = args.coreRecords.filter((row) => row.coreReturnStatus === "returned").length;
  const grossProfitDrag = args.stockRecords.reduce((sum, row) => {
    const costVariance = toAmount(row.latestPoCost) - toAmount(row.averageCost);
    const qtyInHand = Math.max(0, toAmount(row.countInHand));
    if (costVariance <= 0) return sum;
    return sum + costVariance * qtyInHand;
  }, 0);

  const categoryAccumulator = new Map<string, number>();
  for (const row of args.stockRecords) {
    const category = row.category || "Uncategorized";
    const demandUnits = toAmount(row.countOnEstimate) + toAmount(row.countOrdered);
    categoryAccumulator.set(category, (categoryAccumulator.get(category) ?? 0) + demandUnits);
  }
  const categoryUsage = Array.from(categoryAccumulator.entries())
    .map(([category, demandUnits]) => ({ category, demandUnits }))
    .sort((a, b) => b.demandUnits - a.demandUnits)
    .slice(0, 8);

  const vendorAccumulator = new Map<string, { purchasedQty: number; returnedQty: number }>();
  for (const row of args.purchaseRecords) {
    const supplierName = row.supplierName?.trim() || "Unknown supplier";
    const vendor = vendorAccumulator.get(supplierName) ?? { purchasedQty: 0, returnedQty: 0 };
    vendor.purchasedQty += qtyFromApRow(row);
    vendorAccumulator.set(supplierName, vendor);
  }
  for (const row of args.returnRecords) {
    const supplierName = row.supplierName?.trim() || "Unknown supplier";
    const vendor = vendorAccumulator.get(supplierName) ?? { purchasedQty: 0, returnedQty: 0 };
    vendor.returnedQty += qtyFromApRow(row);
    vendorAccumulator.set(supplierName, vendor);
  }
  const vendorReliability = Array.from(vendorAccumulator.entries())
    .map(([supplierName, value]) => ({
      supplierName,
      purchasedQty: value.purchasedQty,
      returnedQty: value.returnedQty,
      fillRate: Math.max(0, 1 - safeRatio(value.returnedQty, value.purchasedQty)),
    }))
    .sort((a, b) => b.purchasedQty - a.purchasedQty)
    .slice(0, 8);

  const deadStock = args.stockRecords
    .filter((row) => toAmount(row.countInHand) > 0 && toAmount(row.countOnEstimate) === 0)
    .map((row) => ({
      code: row.code,
      title: row.title,
      quantity: toAmount(row.countInHand),
      value: toAmount(row.countInHand) * toAmount(row.averageCost),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  const stockouts = args.stockRecords
    .filter((row) => toAmount(row.countInHand) <= 0 && toAmount(row.countOnEstimate) > 0)
    .map((row) => ({
      code: row.code,
      title: row.title,
      quantity: toAmount(row.countOnEstimate),
      value: toAmount(row.countOnEstimate) * toAmount(row.averageCost),
    }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  return {
    kpis: {
      specialOrderRate: safeRatio(specialOrderCount, itemsWithOrders.length),
      rushOrderRate: safeRatio(rushOrderCount, args.stockRecords.length),
      returnRate: safeRatio(returnQty, purchaseQty),
      coreRecoveryRate: safeRatio(recoveredCoreCount, args.coreRecords.length),
      grossProfitDrag,
      stockoutCandidates: stockouts.length,
      deadStockCandidates: deadStock.length,
    },
    categoryUsage,
    vendorReliability,
    deadStock,
    stockouts,
    movementStats: args.movementStats,
  };
}
