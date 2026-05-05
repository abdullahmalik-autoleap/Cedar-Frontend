"use client";

import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────
export interface YoyDeltaChartProps {
  currentData: number[];
  priorData: number[];
  labels: string[];
  /** Full-precision formatter for tooltips (e.g. formatCurrency). */
  valueFormatter?: (n: number) => string;
  currentLabel?: string;
  priorLabel?: string;
  className?: string;
}

interface DeltaPoint {
  label: string;
  /** Percentage change from prior to current (null when prior === 0). */
  pct: number | null;
  /** Absolute change current − prior. */
  abs: number;
  /** Value used by the bar (0 when pct is null). */
  bar: number;
}

const GREEN = "#0E7169";
const RED = "#B91C1C";
const GREEN_MUTED = "rgba(14,113,105,0.15)";
const RED_MUTED = "rgba(185,28,28,0.15)";

function buildData(
  currentData: number[],
  priorData: number[],
  labels: string[],
): DeltaPoint[] {
  const len = Math.min(currentData.length, priorData.length, labels.length);
  return Array.from({ length: len }, (_, i) => {
    const cur = currentData[i] ?? 0;
    const pri = priorData[i] ?? 0;
    const abs = cur - pri;
    const pct = pri !== 0 ? (abs / Math.abs(pri)) * 100 : null;
    return { label: labels[i] ?? "—", pct, abs, bar: pct ?? 0 };
  });
}

// ── Custom tooltip ────────────────────────────────────
interface DeltaTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DeltaPoint; [key: string]: unknown }>;
  valueFormatter: (n: number) => string;
}

function DeltaTooltip({ active, payload, valueFormatter }: DeltaTooltipProps) {
  if (!active || !payload?.length) return null;
  const d: DeltaPoint | undefined = payload[0]?.payload;
  if (!d) return null;

  const pctStr =
    d.pct == null
      ? "—"
      : `${d.pct >= 0 ? "+" : ""}${(Math.round(d.pct * 10) / 10).toFixed(1)}%`;
  const absStr =
    d.abs >= 0
      ? `+${valueFormatter(d.abs)}`
      : `\u2212${valueFormatter(Math.abs(d.abs))}`;
  const color = d.pct == null ? "#64748B" : d.pct >= 0 ? GREEN : RED;

  return (
    <div
      style={{
        borderRadius: 8,
        fontSize: 12,
        fontFamily: "Inter, sans-serif",
        border: "1px solid rgb(226 232 240)",
        background: "#fff",
        padding: "8px 12px",
        boxShadow: "0 2px 8px rgba(0,0,0,.08)",
      }}
    >
      <p style={{ fontWeight: 600, marginBottom: 4, color: "#0F172A" }}>{d.label}</p>
      <p style={{ color, fontWeight: 700, marginBottom: 2 }}>{pctStr}</p>
      <p style={{ color: "#64748B" }}>{absStr} vs prior year</p>
    </div>
  );
}

// ── Component ────────────────────────────────────────
export const YoyDeltaChart = ({
  currentData,
  priorData,
  labels,
  valueFormatter = (n) => String(Math.round(n)),
  currentLabel = "Selected period",
  priorLabel = "Same period last year",
  className,
}: YoyDeltaChartProps) => {
  const data = buildData(currentData, priorData, labels);
  const len = data.length;

  if (len < 1) return null;

  const denseX = len > 10;
  const maxAbs = Math.max(...data.map((d) => Math.abs(d.bar)), 1);
  // Y-axis domain: add 15% headroom above/below so the zero line is visible
  const yDomain = [-(maxAbs * 1.25), maxAbs * 1.25];

  // Estimate Y-axis width from largest label: ±XXX.X%
  const yAxisWidth = Math.max(44, String(Math.round(maxAbs)).length * 7 + 20);

  const positiveCount = data.filter((d) => (d.pct ?? 0) > 0).length;
  const negativeCount = data.filter((d) => (d.pct ?? 0) < 0).length;

  return (
    <div className={cn("w-full", className)}>
      {/* Summary badge row */}
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Period-over-period change vs {priorLabel.toLowerCase()}
        </p>
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-900/30 dark:text-teal-200">
          ▲ {positiveCount} ahead
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-300">
          ▼ {negativeCount} behind
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          {len - positiveCount - negativeCount} even
        </span>
      </div>

      <div className="h-48 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 8, left: 4, bottom: denseX ? 28 : 8 }}
            barCategoryGap="16%"
            aria-label={`Period-over-period change. ${positiveCount} periods ahead, ${negativeCount} behind.`}
          >
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "currentColor" }}
              className="text-slate-500 dark:text-slate-400"
              tickLine={false}
              axisLine={false}
              interval={0}
              angle={denseX ? -35 : 0}
              textAnchor={denseX ? "end" : "middle"}
              height={denseX ? 48 : 24}
            />
            <YAxis
              domain={yDomain}
              tick={{ fontSize: 10, fill: "currentColor" }}
              className="text-slate-500 dark:text-slate-400"
              tickLine={false}
              axisLine={false}
              width={yAxisWidth}
              tickFormatter={(v) => {
                const n = typeof v === "number" ? v : Number(v);
                return `${n >= 0 ? "+" : ""}${Math.round(n * 10) / 10}%`;
              }}
            />
            <ReferenceLine
              y={0}
              stroke="currentColor"
              strokeOpacity={0.25}
              className="text-slate-400 dark:text-slate-500"
            />
            <Tooltip
              cursor={{ fill: "rgba(14, 113, 105, 0.04)" }}
              content={(props) => (
                <DeltaTooltip
                  active={props.active}
                  payload={
                    (props.payload as unknown) as Array<{
                      payload: DeltaPoint;
                      [key: string]: unknown;
                    }>
                  }
                  valueFormatter={valueFormatter}
                />
              )}
            />
            <Bar dataKey="bar" radius={[3, 3, 0, 0]} maxBarSize={32}>
              {data.map((entry, index) => {
                const positive = (entry.pct ?? 0) >= 0;
                return (
                  <Cell
                    key={`delta-cell-${index}`}
                    fill={positive ? GREEN : RED}
                    fillOpacity={entry.pct == null ? 0.3 : 1}
                    // Subtle background tint behind each bar using the same color
                    stroke={positive ? GREEN_MUTED : RED_MUTED}
                    strokeWidth={0}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500" aria-hidden>
        Each bar = % change vs {priorLabel.toLowerCase()}. Hover for exact amounts.
      </p>
    </div>
  );
};
