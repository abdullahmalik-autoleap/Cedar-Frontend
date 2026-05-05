"use client";



import { Button } from "@/shared/components/ui/button";
import { Fragment, useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { format, parseISO } from "date-fns";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { formatCurrency } from "@/shared/lib/format-currency";
import type {
  CreditMemoListResponse,
  CustomerEstimate,
  EstimateServiceLine,
} from "../types";

function formatMoney(value: number | undefined, locale: string): string {
  return formatCurrency(value ?? 0, locale);
}

function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return "—";
  try {
    return format(parseISO(iso), "MMM d, yyyy HH:mm");
  } catch {
    return "—";
  }
}

function estimateTotal(est: CustomerEstimate): number | undefined {
  if (typeof est.grandTotal === "number") return est.grandTotal;
  const inv = est.invoice as { grandTotal?: number } | null | undefined;
  if (inv && typeof inv.grandTotal === "number") return inv.grandTotal;
  const services = est.services;
  if (!services?.length) return undefined;
  let sum = 0;
  for (const s of services) {
    const t = s.serviceTotal?.total;
    if (typeof t === "number") sum += t;
  }
  return sum || undefined;
}

interface CustomerHistoryProps {
  estimates: CustomerEstimate[];
  creditMemos: CreditMemoListResponse | null;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

export function CustomerHistory({
  estimates,
  creditMemos,
  loading,
  error,
  onRetry,
}: CustomerHistoryProps) {
  const t = useTranslations("customerDetail");
  const locale = useLocale();
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const sorted = useMemo(
    () =>
      [...estimates].sort((a, b) => {
        const da = a.createdAt ? parseISO(a.createdAt).getTime() : 0;
        const db = b.createdAt ? parseISO(b.createdAt).getTime() : 0;
        return db - da;
      }),
    [estimates]
  );

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <p>{t("historyLoadError")}</p>
        {onRetry ? (
          <Button type="button" variant="primary" size="sm" className="mt-2" onClick={onRetry}>{t("retry")}</Button>
        ) : null}
      </div>
    );
  }

  if (loading && estimates.length === 0 && !creditMemos) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-gray-800/80"
          />
        ))}
      </div>
    );
  }

  const memos = creditMemos?.records ?? [];

  if (sorted.length === 0 && memos.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        {t("historyEmpty")}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {sorted.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {t("historyEstimates")}
          </h3>
          <ScrollableTable loading={loading}>
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-gray-200 bg-slate-50 text-left text-xs dark:border-gray-700 dark:bg-gray-800/80">
                  <th className="w-8 px-2 py-2" aria-hidden />
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colCode")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colVehicle")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colServices")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colStatus")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colCreated")}
                  </th>
                  <th className="px-3 py-2 text-right font-semibold text-gray-700 dark:text-gray-200">
                    {t("colTotal")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((est) => {
                  const id = est._id;
                  const isOpen = expanded.has(id);
                  const veh = est.vehicle?.name || est.vehicle?.search || "—";
                  const svcCount = est.services?.length ?? 0;
                  const total = estimateTotal(est);
                  const status =
                    est.status ??
                    (est.invoice ? String((est.invoice as { code?: string }).code ?? "") : "—");

                  return (
                    <Fragment key={id}>
                      <tr className="border-b border-gray-100 dark:border-gray-800">
                        <td className="px-2 py-2 align-middle">
                          <button
                            type="button"
                            onClick={() => toggle(id)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            aria-expanded={isOpen}
                            aria-label={t("historyExpandServices")}
                          >
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4" strokeWidth={1.5} />
                            ) : (
                              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                            )}
                          </button>
                        </td>
                        <td className="px-3 py-2 font-mono text-xs text-gray-900 dark:text-gray-100">
                          {est.code || "—"}
                        </td>
                        <td className="max-w-[200px] truncate px-3 py-2 text-gray-800 dark:text-gray-200">
                          {veh}
                        </td>
                        <td className="px-3 py-2 text-gray-800 dark:text-gray-200">
                          {svcCount}
                        </td>
                        <td className="px-3 py-2 capitalize text-gray-800 dark:text-gray-200">
                          {String(status || "—")}
                        </td>
                        <td className="px-3 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                          {formatDateTime(est.createdAt)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-xs text-gray-900 dark:text-gray-100">
                          {total != null ? formatMoney(total, locale) : "—"}
                        </td>
                      </tr>
                      {isOpen && est.services && est.services.length > 0 ? (
                        <tr className="bg-slate-50/80 dark:bg-gray-800/40">
                          <td colSpan={7} className="px-3 py-3">
                            <p className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                              {t("historyExpandServices")}
                            </p>
                            <ul className="space-y-2">
                              {est.services.map((s: EstimateServiceLine, i: number) => {
                                const st = s.serviceTotal;
                                const lineTotal = st?.total;
                                return (
                                  <li
                                    key={s.serviceId || `${id}-s-${i}`}
                                    className="rounded-md border border-gray-100 bg-white px-3 py-2 text-xs dark:border-gray-700 dark:bg-gray-900"
                                  >
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                      <span className="font-medium text-gray-900 dark:text-gray-100">
                                        {s.title || "—"}
                                      </span>
                                      {s.status ? (
                                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                          {s.status}
                                        </span>
                                      ) : null}
                                    </div>
                                    <div className="mt-1 flex flex-wrap gap-3 font-mono text-[11px] text-gray-600 dark:text-gray-400">
                                      <span>
                                        {t("serviceParts")}:{" "}
                                        {formatMoney(st?.part, locale)}
                                      </span>
                                      <span>
                                        {t("serviceLabor")}:{" "}
                                        {formatMoney(st?.labor, locale)}
                                      </span>
                                      <span>
                                        {t("serviceTax")}:{" "}
                                        {formatMoney(st?.taxAmt, locale)}
                                      </span>
                                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                                        {t("colTotal")}:{" "}
                                        {lineTotal != null
                                          ? formatMoney(lineTotal, locale)
                                          : "—"}
                                      </span>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </ScrollableTable>
        </div>
      ) : null}

      {memos.length > 0 ? (
        <div>
          <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {t("historyCreditMemos")}
          </h3>
          <ScrollableTable>
            <table className="w-full min-w-[400px] border-collapse text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-gray-200 bg-slate-50 text-left text-xs dark:border-gray-700 dark:bg-gray-800/80">
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colMemoCode")}
                  </th>
                  <th className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200">
                    {t("colCreated")}
                  </th>
                  <th className="px-3 py-2 text-right font-semibold text-gray-700 dark:text-gray-200">
                    {t("colAmount")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {memos.map((m, i) => (
                  <tr
                    key={m._id || `memo-${i}`}
                    className="border-b border-gray-100 dark:border-gray-800"
                  >
                    <td className="px-3 py-2 font-mono text-xs">{m.code || m._id || "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs">
                      {formatDateTime(m.createdAt)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs">
                      {m.amount != null ? formatMoney(m.amount, locale) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
        </div>
      ) : null}
    </div>
  );
}
