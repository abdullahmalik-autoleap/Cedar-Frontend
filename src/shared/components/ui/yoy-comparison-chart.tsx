"use client";

import { useState } from "react";
import type { TickProp, XAxisTickContentProps } from "recharts/types/util/types";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/shared/lib/cn";

// ── Types ────────────────────────────────────────────
export interface YoyComparisonChartProps {
  currentData: number[];
  priorData: number[];
  /** Per-bucket labels aligned to current- vs prior-year data (shown under each bar). */
  periodPairLabels: Array<{ current: string; prior: string }>;
  currentLabel: string;
  priorLabel: string;
  valueFormatter?: (n: number) => string;
  /** Short description for screen readers (e.g. metric name). */
  metricDescription?: string;
  className?: string;
}

interface RowDatum {
  categoryKey: string;
  priorPeriod: string;
  currentPeriod: string;
  prior: number;
  current: number;
}

/**
 * Renders a per-category dual tick: the prior-year period label sits under the
 * left bar (slate) and the current-year period label sits under the right bar
 * (teal). Offsets are derived from the actual category band width so the labels
 * always align with the bars regardless of how many buckets are visible.
 */
function makeXAxisTick(
  data: RowDatum[],
  bandWidth: number,
  rotate: boolean,
): (props: unknown) => React.ReactNode {
  // Each bar occupies ~half the band; its center sits ~1/4 of the band off
  // the category center. Clamp so labels never collide or drift too far.
  const offset = Math.max(8, Math.min(28, bandWidth / 4));
  const angle = rotate ? -35 : 0;
  const baseY = 14;

  const renderLabel = (
    text: string,
    cx: number,
    color: string,
  ): React.ReactElement => {
    if (rotate) {
      return (
        <text
          x={cx}
          y={baseY}
          fill={color}
          fontSize={10}
          fontFamily="Menlo, monospace"
          textAnchor="end"
          transform={`rotate(${angle}, ${cx}, ${baseY})`}
        >
          {text}
        </text>
      );
    }
    return (
      <text
        x={cx}
        y={baseY}
        fill={color}
        fontSize={10}
        fontFamily="Menlo, monospace"
        textAnchor="middle"
      >
        {text}
      </text>
    );
  };

  function XAxisTick(rawProps: unknown): React.ReactNode {
    const props = (rawProps ?? {}) as {
      x?: number | string;
      y?: number | string;
      index?: number;
      payload?: { index?: number };
    };
    const x = typeof props.x === "number" ? props.x : Number(props.x ?? 0);
    const y = typeof props.y === "number" ? props.y : Number(props.y ?? 0);
    const idx =
      typeof props.index === "number"
        ? props.index
        : typeof props.payload?.index === "number"
          ? props.payload.index
          : -1;
    const row = idx >= 0 ? data[idx] : undefined;
    if (!row) return <g />;
    return (
      <g transform={`translate(${x}, ${y})`}>
        {renderLabel(row.priorPeriod, -offset, "#94A3B8")}
        {renderLabel(row.currentPeriod, offset, "#0F766E")}
      </g>
    );
  }
  return XAxisTick;
}

/**
 * Compact Y-axis label formatter: abbreviates large numbers so labels always fit.
 */
function makeAxisFormatter(fullFmt: (n: number) => string): (v: number) => string {
  const zeroStr = fullFmt(0);
  const prefixMatch = /^([^0-9\-\s]+)/.exec(zeroStr);
  const prefix = prefixMatch?.[1] ?? "";

  return (v: number): string => {
    if (v === 0) return zeroStr;
    const abs = Math.abs(v);
    const sign = v < 0 ? "-" : "";
    if (abs >= 1_000_000) {
      const n = abs / 1_000_000;
      const s = n % 1 === 0 ? String(n) : n.toFixed(1).replace(/\.0$/, "");
      return `${sign}${prefix}${s}M`;
    }
    if (abs >= 1_000) {
      const n = abs / 1_000;
      const s = n % 1 === 0 ? String(n) : n.toFixed(1).replace(/\.0$/, "");
      return `${sign}${prefix}${s}K`;
    }
    return fullFmt(v).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  };
}

/** Approximate pixel width of a string at 11px sans-serif. */
function estimateLabelWidth(s: string): number {
  return Math.ceil(s.length * 6.5) + 8;
}

// ── Component ────────────────────────────────────────
export const YoyComparisonChart = ({
  currentData,
  priorData,
  periodPairLabels,
  currentLabel,
  priorLabel,
  valueFormatter = (n) => String(Math.round(n)),
  metricDescription = "comparison",
  className,
}: YoyComparisonChartProps) => {
  const [containerWidth, setContainerWidth] = useState(900);

  const len = Math.min(currentData.length, priorData.length, periodPairLabels.length);
  if (len < 1) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400" role="status">
        No chart data for this range.
      </p>
    );
  }

  const data: RowDatum[] = Array.from({ length: len }, (_, i) => ({
    categoryKey: `c${i}`,
    priorPeriod: periodPairLabels[i]?.prior ?? "—",
    currentPeriod: periodPairLabels[i]?.current ?? "—",
    prior: priorData[i] ?? 0,
    current: currentData[i] ?? 0,
  }));

  const last = data[len - 1];
  const fmt = valueFormatter;
  const axisFmt = makeAxisFormatter(fmt);

  // Compute Y-axis width from the longest tick label so it never clips.
  const maxValue = Math.max(...currentData.slice(0, len), ...priorData.slice(0, len), 0);
  const minValue = Math.min(...currentData.slice(0, len), ...priorData.slice(0, len), 0);
  const longestAxisLabel = [maxValue, minValue, 0]
    .map((v) => axisFmt(v))
    .reduce((a, b) => (a.length >= b.length ? a : b), "");
  const yAxisWidth = Math.max(48, estimateLabelWidth(longestAxisLabel));

  // Estimate band width: plot width = container - y axis - horizontal margins.
  const HORIZONTAL_MARGIN = 12; // left (4) + right (8) margin used below
  const plotWidth = Math.max(0, containerWidth - yAxisWidth - HORIZONTAL_MARGIN);
  const bandWidth = plotWidth > 0 ? plotWidth / len : 64;

  // Rotate when each label would overflow its half-band. Roughly: if half-band
  // is narrower than the longest period label (~6 chars × 6.5px ≈ 40px), rotate.
  const longestPeriodLabel = data
    .flatMap((d) => [d.priorPeriod, d.currentPeriod])
    .reduce((a, b) => (a.length >= b.length ? a : b), "");
  const rotateLabels = bandWidth / 2 < estimateLabelWidth(longestPeriodLabel);
  const xAxisHeight = rotateLabels ? 56 : 32;
  const bottomMargin = rotateLabels ? 8 : 4;

  const ariaSummary = `${metricDescription}. ${len} periods. Prior year on the left, selected period on the right — ${priorLabel}, then ${currentLabel}.`;

  const tooltipLabelFormatter: (
    label: unknown,
    payload: readonly { payload?: unknown }[] | undefined,
  ) => string = (_label, payload) => {
    const row = payload?.[0]?.payload as
      | { priorPeriod?: string; currentPeriod?: string }
      | undefined;
    if (!row?.priorPeriod || !row?.currentPeriod) return "";
    return `${row.priorPeriod} vs ${row.currentPeriod}`;
  };

  const XAxisTick = makeXAxisTick(data, bandWidth, rotateLabels);

  return (
    <div className={cn("w-full", className)}>
      {last ? (
        <p className="mb-2 font-mono text-xs text-slate-500 dark:text-slate-400" aria-hidden>
          {last.priorPeriod}: {fmt(last.prior)} · {last.currentPeriod}: {fmt(last.current)}
        </p>
      ) : null}

      <div className="h-72 w-full min-w-0">
        <ResponsiveContainer
          width="100%"
          height="100%"
          onResize={(w) => {
            if (typeof w === "number" && w > 0) setContainerWidth(w);
          }}
        >
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 4, bottom: bottomMargin }}
            barCategoryGap="12%"
            barGap={4}
            accessibilityLayer
            aria-label={ariaSummary}
          >
            <CartesianGrid
              vertical={false}
              stroke="currentColor"
              className="text-slate-200 dark:text-[#243044]"
              strokeOpacity={0.35}
            />
            <XAxis
              dataKey="categoryKey"
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={XAxisTick as unknown as TickProp<XAxisTickContentProps>}
              height={xAxisHeight}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "currentColor" }}
              className="text-slate-500 dark:text-slate-400"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => axisFmt(typeof v === "number" ? v : Number(v))}
              width={yAxisWidth}
            />
            <Tooltip
              cursor={{ fill: "rgba(14, 113, 105, 0.06)" }}
              formatter={(value, name) => [
                fmt(typeof value === "number" ? value : Number(value)),
                String(name),
              ]}
              labelFormatter={tooltipLabelFormatter}
              contentStyle={{
                borderRadius: "8px",
                fontSize: "12px",
                fontFamily: "Inter, sans-serif",
                border: "1px solid rgb(226 232 240)",
              }}
              wrapperStyle={{ outline: "none" }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{
                fontSize: "12px",
                fontFamily: "Inter, sans-serif",
                paddingBottom: "4px",
              }}
            />
            {/* Prior year first (left); current year second (right) */}
            <Bar
              dataKey="prior"
              name={priorLabel}
              fill="#94A3B8"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Bar
              dataKey="current"
              name={currentLabel}
              fill="#0E7169"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
