import type { ProfitabilityMarginBlock } from "../types/api-report-types";

/**
 * Stable column order for CSV/Excel exports (Zendesk-style “jumbled CSV” mitigation).
 */
export const PROFITABILITY_EXPORT_COLUMNS: (keyof ProfitabilityMarginBlock)[] = [
  "_id",
  "totalGrossPrice",
  "totalPrice",
  "totalNetRevenue",
  "totalCost",
  "serviceCharges",
  "orderFees",
  "partPrice",
  "partCost",
  "laborPrice",
  "laborCost",
  "laborGrossPrice",
  "tirePrice",
  "tireCost",
  "subletPrice",
  "subletCost",
  "otherPrice",
  "otherCost",
  "hazmatFeePrice",
  "hazmatFeeCost",
  "partMargin",
  "laborMargin",
  "tireMargin",
  "subletMargin",
  "otherMargin",
  "hazmatFeeMargin",
  "totalMargin",
  "totalDiscount",
  "totalGrossProfit",
  "totalProfit",
  "totalProfitPercentage",
  "partProfit",
  "partProfitPercentage",
  "laborProfit",
  "laborProfitPercentage",
];

function cell(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  return String(value);
}

function escapeCsvField(raw: string): string {
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/** One row object keyed by column id (stable order via {@link PROFITABILITY_EXPORT_COLUMNS}). */
export function profitabilityBlockToRow(block: ProfitabilityMarginBlock): Record<string, string> {
  const row: Record<string, string> = {};
  for (const key of PROFITABILITY_EXPORT_COLUMNS) {
    row[key] = cell(block[key]);
  }
  return row;
}

export function rowsToCsv(headers: string[], rows: Record<string, string>[]): string {
  const headerLine = headers.map(escapeCsvField).join(",");
  const body = rows.map((r) => headers.map((h) => escapeCsvField(r[h] ?? "")).join(","));
  return [headerLine, ...body].join("\n");
}

export function profitabilityBlocksToCsv(blocks: ProfitabilityMarginBlock[]): string {
  const headers = PROFITABILITY_EXPORT_COLUMNS as string[];
  const rows = blocks.map(profitabilityBlockToRow);
  return rowsToCsv(headers, rows);
}
