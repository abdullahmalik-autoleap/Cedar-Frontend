"use client";

import { Check, Copy } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Typography } from "@/shared/components/ui/typography";
import { cn } from "@/shared/lib/cn";
import { formatCurrency } from "@/shared/lib/format-currency";

// ── Types ────────────────────────────────────────────
interface MetricSeries {
  current: number[];
  prior: number[];
  periodPairLabels: Array<{ current: string; prior: string }>;
}

export interface YoyRawDataSectionProps {
  sales: MetricSeries;
  cars: MetricSeries;
  profit: MetricSeries;
  tires: MetricSeries;
  className?: string;
}

// ── Helpers ──────────────────────────────────────────
function pctDelta(cur: number, prior: number): number | null {
  if (prior === 0) return null;
  return ((cur - prior) / Math.abs(prior)) * 100;
}

function fmtPct(d: number | null): string {
  if (d == null) return "—";
  const rounded = Math.round(d * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)}%`;
}

function fmtSignedCurrency(n: number, locale: string): string {
  const formatted = formatCurrency(Math.abs(n), locale);
  if (n > 0) return `+${formatted}`;
  if (n < 0) return `\u2212${formatted}`;
  return formatted;
}

function fmtSignedInt(n: number, locale: string): string {
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  if (n > 0) return `+${nf.format(n)}`;
  if (n < 0) return `\u2212${nf.format(Math.abs(n))}`;
  return nf.format(0);
}

function periodLabel(prior: string, current: string): string {
  if (!prior || prior === "—") return current;
  if (!current || current === "—") return prior;
  return `${prior} \u2192 ${current}`;
}

function sum(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}

// ── Subcomponents ────────────────────────────────────
interface MetricTableProps {
  label: string;
  series: MetricSeries;
  formatValue: (n: number) => string;
  formatDelta: (n: number) => string;
  totalLabel: string;
  columnHeaders: { period: string; prior: string; current: string; delta: string; deltaPct: string };
}

function MetricTable({
  label,
  series,
  formatValue,
  formatDelta,
  totalLabel,
  columnHeaders,
}: MetricTableProps) {
  const len = Math.min(series.current.length, series.prior.length, series.periodPairLabels.length);
  if (len < 1) return null;

  const rows = Array.from({ length: len }, (_, i) => {
    const prior = series.prior[i] ?? 0;
    const current = series.current[i] ?? 0;
    return {
      period: periodLabel(
        series.periodPairLabels[i]?.prior ?? "",
        series.periodPairLabels[i]?.current ?? "",
      ),
      prior,
      current,
      delta: current - prior,
      deltaPct: pctDelta(current, prior),
    };
  });

  const priorTotal = sum(series.prior.slice(0, len));
  const currentTotal = sum(series.current.slice(0, len));
  const totalDelta = currentTotal - priorTotal;
  const totalDeltaPct = pctDelta(currentTotal, priorTotal);

  return (
    <div className="space-y-2">
      <Typography variant="bodyMedium" className="text-slate-900 dark:text-slate-100">
        {label}
      </Typography>
      <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-[#243044]">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="bg-slate-50 dark:bg-[#1A2234]">
            <tr>
              <th
                scope="col"
                className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {columnHeaders.period}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {columnHeaders.prior}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {columnHeaders.current}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {columnHeaders.delta}
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                {columnHeaders.deltaPct}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={idx}
                className="border-t border-slate-100 dark:border-[#1A2234] hover:bg-slate-50/60 dark:hover:bg-[#1A2234]/60"
              >
                <td className="px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                  {r.period}
                </td>
                <td className="px-3 py-1.5 text-right font-mono text-sm text-slate-700 dark:text-slate-300">
                  {formatValue(r.prior)}
                </td>
                <td className="px-3 py-1.5 text-right font-mono text-sm text-slate-900 dark:text-slate-100">
                  {formatValue(r.current)}
                </td>
                <td
                  className={cn(
                    "px-3 py-1.5 text-right font-mono text-sm",
                    r.delta > 0
                      ? "text-emerald-700 dark:text-emerald-400"
                      : r.delta < 0
                        ? "text-rose-700 dark:text-rose-400"
                        : "text-slate-500 dark:text-slate-400",
                  )}
                >
                  {formatDelta(r.delta)}
                </td>
                <td
                  className={cn(
                    "px-3 py-1.5 text-right font-mono text-sm",
                    r.deltaPct == null
                      ? "text-slate-500 dark:text-slate-400"
                      : r.deltaPct > 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : r.deltaPct < 0
                          ? "text-rose-700 dark:text-rose-400"
                          : "text-slate-500 dark:text-slate-400",
                  )}
                >
                  {fmtPct(r.deltaPct)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-slate-50 dark:border-[#243044] dark:bg-[#1A2234]">
              <td className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                {totalLabel}
              </td>
              <td className="px-3 py-2 text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatValue(priorTotal)}
              </td>
              <td className="px-3 py-2 text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatValue(currentTotal)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 text-right font-mono text-sm font-semibold",
                  totalDelta > 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : totalDelta < 0
                      ? "text-rose-700 dark:text-rose-400"
                      : "text-slate-700 dark:text-slate-300",
                )}
              >
                {formatDelta(totalDelta)}
              </td>
              <td
                className={cn(
                  "px-3 py-2 text-right font-mono text-sm font-semibold",
                  totalDeltaPct == null
                    ? "text-slate-700 dark:text-slate-300"
                    : totalDeltaPct > 0
                      ? "text-emerald-700 dark:text-emerald-400"
                      : totalDeltaPct < 0
                        ? "text-rose-700 dark:text-rose-400"
                        : "text-slate-700 dark:text-slate-300",
                )}
              >
                {fmtPct(totalDeltaPct)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

// ── Component ────────────────────────────────────────
export const YoyRawDataSection = ({
  sales,
  cars,
  profit,
  tires,
  className,
}: YoyRawDataSectionProps) => {
  const t = useTranslations("reports.yoy");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);

  // Pair labels are identical across metrics (same buckets), so we use sales as
  // the source of truth for periods and length.
  const len = sales.periodPairLabels.length;

  const intFmt = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    [locale],
  );

  const fmtCurrency = (n: number) => formatCurrency(n, locale);
  const fmtCurrencyDelta = (n: number) => fmtSignedCurrency(n, locale);
  const fmtInt = (n: number) => intFmt.format(Math.round(n));
  const fmtIntDelta = (n: number) => fmtSignedInt(n, locale);

  const columnHeaders = useMemo(
    () => ({
      period: t("rawDataColPeriod"),
      prior: t("rawDataColPrior"),
      current: t("rawDataColCurrent"),
      delta: t("rawDataColDelta"),
      deltaPct: t("rawDataColDeltaPct"),
    }),
    [t],
  );

  const labels = useMemo(
    () => ({
      sales: t("kpiTotalSales"),
      cars: t("kpiCarsServiced"),
      profit: t("kpiGrossProfit"),
      tires: t("kpiTireSales"),
    }),
    [t],
  );

  /**
   * Build a single wide TSV table that pastes into Gmail/Outlook as one
   * formatted table. Includes all four metrics side-by-side, plus a totals row.
   */
  const buildTsv = (): string => {
    const headerCells = [
      columnHeaders.period,
      `${labels.sales} — ${columnHeaders.prior}`,
      `${labels.sales} — ${columnHeaders.current}`,
      `${labels.sales} — ${columnHeaders.deltaPct}`,
      `${labels.cars} — ${columnHeaders.prior}`,
      `${labels.cars} — ${columnHeaders.current}`,
      `${labels.cars} — ${columnHeaders.deltaPct}`,
      `${labels.profit} — ${columnHeaders.prior}`,
      `${labels.profit} — ${columnHeaders.current}`,
      `${labels.profit} — ${columnHeaders.deltaPct}`,
      `${labels.tires} — ${columnHeaders.prior}`,
      `${labels.tires} — ${columnHeaders.current}`,
      `${labels.tires} — ${columnHeaders.deltaPct}`,
    ];

    const lines: string[] = [headerCells.join("\t")];

    for (let i = 0; i < len; i++) {
      const period = periodLabel(
        sales.periodPairLabels[i]?.prior ?? "",
        sales.periodPairLabels[i]?.current ?? "",
      );
      const sP = sales.prior[i] ?? 0;
      const sC = sales.current[i] ?? 0;
      const cP = cars.prior[i] ?? 0;
      const cC = cars.current[i] ?? 0;
      const pP = profit.prior[i] ?? 0;
      const pC = profit.current[i] ?? 0;
      const tP = tires.prior[i] ?? 0;
      const tC = tires.current[i] ?? 0;

      lines.push(
        [
          period,
          fmtCurrency(sP),
          fmtCurrency(sC),
          fmtPct(pctDelta(sC, sP)),
          fmtInt(cP),
          fmtInt(cC),
          fmtPct(pctDelta(cC, cP)),
          fmtCurrency(pP),
          fmtCurrency(pC),
          fmtPct(pctDelta(pC, pP)),
          fmtCurrency(tP),
          fmtCurrency(tC),
          fmtPct(pctDelta(tC, tP)),
        ].join("\t"),
      );
    }

    const totalsRow = [
      t("rawDataTotal"),
      fmtCurrency(sum(sales.prior.slice(0, len))),
      fmtCurrency(sum(sales.current.slice(0, len))),
      fmtPct(
        pctDelta(sum(sales.current.slice(0, len)), sum(sales.prior.slice(0, len))),
      ),
      fmtInt(sum(cars.prior.slice(0, len))),
      fmtInt(sum(cars.current.slice(0, len))),
      fmtPct(
        pctDelta(sum(cars.current.slice(0, len)), sum(cars.prior.slice(0, len))),
      ),
      fmtCurrency(sum(profit.prior.slice(0, len))),
      fmtCurrency(sum(profit.current.slice(0, len))),
      fmtPct(
        pctDelta(sum(profit.current.slice(0, len)), sum(profit.prior.slice(0, len))),
      ),
      fmtCurrency(sum(tires.prior.slice(0, len))),
      fmtCurrency(sum(tires.current.slice(0, len))),
      fmtPct(
        pctDelta(sum(tires.current.slice(0, len)), sum(tires.prior.slice(0, len))),
      ),
    ];
    lines.push(totalsRow.join("\t"));

    return lines.join("\n");
  };

  const handleCopy = async () => {
    const tsv = buildTsv();
    try {
      await navigator.clipboard.writeText(tsv);
      setCopied(true);
      toast.success(t("rawDataCopied"));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("rawDataCopyFailed"));
    }
  };

  if (len < 1) return null;

  return (
    <section
      data-testid="yoy-raw-data"
      className={cn(
        "rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243044] dark:bg-[#111827]",
        className,
      )}
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <Typography variant="h3">{t("rawDataSectionTitle")}</Typography>
          <Typography variant="caption" color="muted" className="mt-1 block">
            {t("rawDataSectionSubtitle")}
          </Typography>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold shadow-xs transition-colors",
            copied
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-700/50 dark:bg-emerald-900/30 dark:text-emerald-100"
              : "border-slate-200 bg-white text-slate-900 hover:bg-slate-50 dark:border-[#243044] dark:bg-[#1A2234] dark:text-slate-100 dark:hover:bg-[#243044]",
          )}
        >
          {copied ? (
            <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          ) : (
            <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          )}
          {copied ? t("rawDataCopied") : t("rawDataCopyAll")}
        </button>
      </div>

      <div className="mt-4 grid gap-5">
        <MetricTable
          label={labels.sales}
          series={sales}
          formatValue={fmtCurrency}
          formatDelta={fmtCurrencyDelta}
          totalLabel={t("rawDataTotal")}
          columnHeaders={columnHeaders}
        />
        <MetricTable
          label={labels.cars}
          series={cars}
          formatValue={fmtInt}
          formatDelta={fmtIntDelta}
          totalLabel={t("rawDataTotal")}
          columnHeaders={columnHeaders}
        />
        <MetricTable
          label={labels.profit}
          series={profit}
          formatValue={fmtCurrency}
          formatDelta={fmtCurrencyDelta}
          totalLabel={t("rawDataTotal")}
          columnHeaders={columnHeaders}
        />
        <MetricTable
          label={labels.tires}
          series={tires}
          formatValue={fmtCurrency}
          formatDelta={fmtCurrencyDelta}
          totalLabel={t("rawDataTotal")}
          columnHeaders={columnHeaders}
        />
      </div>
    </section>
  );
};
