"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { PoStatusBadge } from "@/features/accounts-payable/components/po-status-badge";
import type { OnlinePurchaseOrderRow, PurchaseOrderDetail } from "../lib/mock-types";
import { formatCurrency } from "@/shared/lib/format-currency";

import { useRoPartsOrdering } from "../hooks/use-ro-parts-ordering";

interface RoPartsOrderingTabProps {
  estimateId: string;
  companyId: string | null;
  shopId: string | null;
  onGoToWorkDetails: () => void;
}

interface SummaryStatus {
  label: string;
  className: string;
}

function toNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function formatDate(value: string | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function normalizeStatus(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function resolveSummaryStatus(
  rows: OnlinePurchaseOrderRow[],
  t: ReturnType<typeof useTranslations>
): SummaryStatus {
  if (rows.length === 0) {
    return {
      label: t("summary.noOrders"),
      className: "bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-200",
    };
  }

  const statuses = rows.map((row) => normalizeStatus(row.pOStatus));
  const hasPending = statuses.some(
    (status) =>
      status === "draft" ||
      status.includes("unordered") ||
      status.includes("partial") ||
      status.length === 0
  );
  const allCancelled = statuses.every((status) => status.includes("cancel"));
  const allDelivered = statuses.every((status) => status.includes("deliver"));
  const allOrderedOrDelivered = statuses.every(
    (status) => status === "ordered" || status.includes("deliver")
  );

  if (allCancelled) {
    return {
      label: t("summary.statusCancelled"),
      className: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200",
    };
  }
  if (allDelivered) {
    return {
      label: t("summary.statusAllDelivered"),
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
    };
  }
  if (allOrderedOrDelivered && !hasPending) {
    return {
      label: t("summary.statusAllOrdered"),
      className: "bg-teal-100 text-teal-800 dark:bg-teal-950/40 dark:text-teal-200",
    };
  }

  return {
    label: t("summary.statusSomePending"),
    className: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
  };
}

export const RoPartsOrderingTab = ({
  estimateId,
  companyId,
  shopId,
  onGoToWorkDetails,
}: RoPartsOrderingTabProps) => {
  const t = useTranslations("repairOrders.create.partsOrdering");
  const locale = useLocale();
  const [expandedPoIds, setExpandedPoIds] = useState<Set<string>>(new Set());
  const { poRows, poDetails, poCount, totalOrderedValue, isLoading, isError } =
    useRoPartsOrdering({
      estimateId,
      companyId,
      shopId,
      enabled: true,
    });

  const summaryStatus = useMemo(() => resolveSummaryStatus(poRows, t), [poRows, t]);

  const handleToggleExpanded = (poId: string) => {
    setExpandedPoIds((prev) => {
      const next = new Set(prev);
      if (next.has(poId)) {
        next.delete(poId);
      } else {
        next.add(poId);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        {t("loading")}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-xs dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        {t("loadError")}
      </div>
    );
  }

  if (poRows.length === 0) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{t("emptyTitle")}</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-zinc-300">{t("emptyDescription")}</p>
        <button
          type="button"
          onClick={onGoToWorkDetails}
          className="mt-4 inline-flex items-center rounded-full bg-[#0E7169] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0D5F59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#99F6E4] focus-visible:ring-offset-2"
        >
          {t("goToWorkDetails")}
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">{t("summary.title")}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className="rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{t("summary.totalPos")}</p>
            <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-zinc-100">
              {poCount}
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{t("summary.totalOrderedValue")}</p>
            <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums dark:text-zinc-100">
              {formatCurrency(totalOrderedValue, locale)}
            </p>
          </div>
          <div className="rounded-md bg-slate-50 p-3 dark:bg-zinc-800/60">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{t("summary.overallStatus")}</p>
            <span
              className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${summaryStatus.className}`}
            >
              {summaryStatus.label}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        {poRows.map((row) => {
          const detail = poDetails.get(row._id) ?? null;
          const isExpanded = expandedPoIds.has(row._id);
          const lineItemCount = detail?.items?.length ?? 0;
          const supplierName =
            typeof row.supplier === "string"
              ? row.supplier
              : (detail?.supplier?.name ?? t("poCard.unknownSupplier"));
          const displayTotal =
            toNumber(row.totalAmount) > 0 ? toNumber(row.totalAmount) : toNumber(detail?.total?.grand);

          return (
            <article
              key={row._id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{t("poCard.poNumber")}</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100">
                    {row.code ?? "—"}
                  </p>
                </div>
                <PoStatusBadge pOStatus={row.pOStatus} />
              </div>

              <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-zinc-400">{t("poCard.supplier")}</dt>
                  <dd className="text-slate-900 dark:text-zinc-100">{supplierName || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-zinc-400">{t("poCard.orderDate")}</dt>
                  <dd className="text-slate-900 dark:text-zinc-100">
                    {formatDate(row.dateOrdered, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-zinc-400">{t("poCard.deliveryDate")}</dt>
                  <dd className="text-slate-900 dark:text-zinc-100">
                    {formatDate(row.deliveryDate, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-zinc-400">{t("poCard.total")}</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                    {formatCurrency(displayTotal, locale)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-slate-200 pt-3 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => handleToggleExpanded(row._id)}
                  className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  {isExpanded ? t("poCard.collapseLineItems") : t("poCard.expandLineItems", { count: lineItemCount })}
                </button>
              </div>

              {isExpanded ? (
                <div className="mt-3 overflow-hidden rounded-md border border-slate-200 dark:border-zinc-700">
                  <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-zinc-700">
                    <thead className="bg-slate-50 dark:bg-zinc-800/60">
                      <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                        <th className="px-3 py-2">{t("lineItems.partName")}</th>
                        <th className="px-3 py-2 text-right">{t("lineItems.qty")}</th>
                        <th className="px-3 py-2 text-right">{t("lineItems.cost")}</th>
                        <th className="px-3 py-2 text-right">{t("lineItems.subtotal")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                      {(detail?.items ?? []).map((item) => (
                        <tr key={item._id ?? `${row._id}-${item.code}-${item.title}`}>
                          <td className="px-3 py-2 text-slate-900 dark:text-zinc-100">
                            {item.title || item.code || "—"}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                            {toNumber(item.quantity)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                            {formatCurrency(toNumber(item.cost), locale)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                            {formatCurrency(toNumber(item.subTotal), locale)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {lineItemCount === 0 ? (
                    <p className="border-t border-slate-200 px-3 py-2 text-xs text-slate-500 dark:border-zinc-700 dark:text-zinc-400">
                      {t("lineItems.none")}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-slate-600 dark:text-zinc-300">{t("footer.orderPartsHint")}</p>
        <button
          type="button"
          onClick={onGoToWorkDetails}
          className="mt-3 inline-flex items-center rounded-full bg-[#0E7169] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0D5F59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#99F6E4] focus-visible:ring-offset-2"
        >
          {t("goToWorkDetails")}
        </button>
      </section>
    </div>
  );
};
