"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { format, parseISO } from "date-fns";
import { ArrowDown, ArrowUp, MailX, PhoneOff } from "lucide-react";
import { ScrollableTable } from "@/shared/components/ui/scrollable-table";
import { formatCurrency } from "@/shared/lib/format-currency";
import type { Customer, CustomerListSortField } from "../types";
import { CustomerTagBadge } from "./customer-tag-badge";

const MAX_VISIBLE_TAGS = 2;

function formatMoney(value: number | undefined, locale: string): string {
  return formatCurrency(value ?? 0, locale);
}

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = parseISO(iso);
    return format(d, "MMM d, yyyy");
  } catch {
    return "—";
  }
}

function recentInvoiceAmount(inv: Customer["recentInvoice"]): number | undefined {
  if (!inv || typeof inv !== "object" || Array.isArray(inv)) return undefined;
  const rec = inv as Record<string, unknown>;
  const amt = rec.invoiceAmount;
  return typeof amt === "number" ? amt : undefined;
}

function recentInvoiceDate(inv: Customer["recentInvoice"]): string | undefined {
  if (!inv || typeof inv !== "object" || Array.isArray(inv)) return undefined;
  const rec = inv as Record<string, unknown>;
  const d = rec.invoiceDate;
  return typeof d === "string" ? d : undefined;
}

function customerDetailHref(c: Customer): string {
  return `/customers/${c._id}`;
}

interface SortableThProps {
  label: string;
  field: CustomerListSortField;
  currentField: CustomerListSortField;
  currentOrder: 1 | -1;
  onSort: (field: CustomerListSortField) => void;
  className?: string;
}

function SortableTh({
  label,
  field,
  currentField,
  currentOrder,
  onSort,
  className,
}: SortableThProps) {
  const t = useTranslations("customers");
  const active = currentField === field;
  return (
    <th scope="col" className={className}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-teal-700 dark:text-gray-200 dark:hover:text-teal-400"
        title={
          active && currentOrder === 1 ? t("sortDesc") : t("sortAsc")
        }
      >
        {label}
        {active &&
          (currentOrder === 1 ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          ))}
      </button>
    </th>
  );
}

interface CustomerTableProps {
  customers: Customer[];
  sortField: CustomerListSortField;
  sortOrder: 1 | -1;
  onSort: (field: CustomerListSortField) => void;
  locale: string;
  loading?: boolean;
}

export function CustomerTable({
  customers,
  sortField,
  sortOrder,
  onSort,
  locale,
  loading,
}: CustomerTableProps) {
  const t = useTranslations("customers");
  const router = useRouter();
  const thClass =
    "border-b border-gray-200 bg-slate-50 px-3 py-2 text-left text-xs dark:border-gray-700 dark:bg-gray-800/80";
  const tdClass =
    "border-b border-gray-100 px-3 py-1.5 text-sm text-gray-900 dark:border-gray-800 dark:text-gray-100";

  return (
    <ScrollableTable loading={loading}>
      <table className="w-full min-w-[960px] table-fixed border-collapse font-sans">
        <thead className="sticky top-0 z-10">
          <tr>
            <SortableTh
              label={t("columnName")}
              field="fullNameQBO"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              className={`${thClass} w-[18%]`}
            />
            <th className={`${thClass} w-[14%]`}>{t("columnContact")}</th>
            <SortableTh
              label={t("columnVehicles")}
              field="vehicleSort"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              className={`${thClass} w-[14%]`}
            />
            <th className={`${thClass} w-[12%]`}>{t("columnTags")}</th>
            <SortableTh
              label={t("columnLastInvoice")}
              field="lastInvoiceDate"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              className={`${thClass} w-[12%]`}
            />
            <SortableTh
              label={t("columnTotalSales")}
              field="totalSales"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              className={`${thClass} w-[10%]`}
            />
            <th className={`${thClass} w-[10%]`}>{t("columnBalance")}</th>
            <SortableTh
              label={t("columnRoCount")}
              field="roCount"
              currentField={sortField}
              currentOrder={sortOrder}
              onSort={onSort}
              className={`${thClass} w-[10%]`}
            />
          </tr>
        </thead>
        <tbody>
          {loading &&
            customers.length === 0 &&
            Array.from({ length: 8 }).map((_, i) => (
              <tr key={`sk-${i}`}>
                {(["w-28", "w-24", "w-32", "w-16", "w-20", "w-16", "w-16", "w-8"] as const).map(
                  (w, j) => (
                    <td key={j} className={tdClass}>
                      <div className={`h-4 ${w} animate-pulse rounded bg-gray-200 dark:bg-gray-700`} />
                    </td>
                  )
                )}
              </tr>
            ))}
          {!loading &&
            customers.map((c) => {
              const primaryVehicle = c.vehicles?.[0];
              const vehicleLabel =
                primaryVehicle?.name ||
                primaryVehicle?.vehicleName ||
                c.vehicleSort?.trim() ||
                "";
              const extraVehicles =
                (c.vehicleCount ?? c.vehicles?.length ?? 0) > 1
                  ? (c.vehicleCount ?? c.vehicles?.length ?? 0) - 1
                  : 0;
              const balance = c.outstandingBalance ?? 0;
              const balanceHighlight = balance > 0;

              return (
                <tr
                  key={c._id}
                  className="cursor-pointer hover:bg-slate-50/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:hover:bg-gray-800/50"
                  role="link"
                  tabIndex={0}
                  onClick={() => router.push(customerDetailHref(c))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(customerDetailHref(c));
                    }
                  }}
                >
                  <td className={tdClass}>
                    <div className="flex flex-wrap items-center gap-1.5 font-medium text-gray-900 dark:text-gray-100">
                      <span>{c.fullName || c.fullNameQBO || "—"}</span>
                      {c.isFleetCustomer ? (
                        <span className="inline-flex shrink-0 rounded-full bg-teal-100 px-1.5 py-0 text-[10px] font-semibold uppercase tracking-wide text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                          {t("fleetBadge")}
                        </span>
                      ) : null}
                    </div>
                    {c.companyName ? (
                      <div className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {c.companyName}
                      </div>
                    ) : null}
                  </td>
                  <td className={`${tdClass} align-top`}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(c.emailPreference?.unsubscribed ?? 0) > 0 ? (
                        <span
                          className="inline-flex"
                          title={t("emailOptOutTitle")}
                        >
                          <MailX
                            className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                            strokeWidth={1.5}
                            aria-hidden
                          />
                        </span>
                      ) : null}
                      {(c.phonePreference?.unsubscribed ?? 0) > 0 ? (
                        <span
                          className="inline-flex"
                          title={t("phoneOptOutTitle")}
                        >
                          <PhoneOff
                            className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                            strokeWidth={1.5}
                            aria-hidden
                          />
                        </span>
                      ) : null}
                    </div>
                    <div className="font-mono text-xs text-gray-800 dark:text-gray-200">
                      {c.phone || "—"}
                    </div>
                    <div className="truncate text-xs text-gray-600 dark:text-gray-300">
                      {(c.email || "").toLowerCase() || "—"}
                    </div>
                  </td>
                  <td className={tdClass}>
                    {vehicleLabel ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-gray-800 dark:text-gray-200">
                          {vehicleLabel}
                        </span>
                        {extraVehicles > 0 ? (
                          <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                            {t("vehiclesCount", { count: extraVehicles })}
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-gray-400">{t("noVehicles")}</span>
                    )}
                  </td>
                  <td className={tdClass}>
                    {c.tags && c.tags.length > 0 ? (
                      <div className="flex flex-nowrap items-center gap-1 overflow-hidden">
                        {c.tags.slice(0, MAX_VISIBLE_TAGS).map((tag, idx) => (
                          <CustomerTagBadge
                            key={
                              (typeof tag._id === "string" && tag._id) ||
                              `${c._id}-tag-${idx}`
                            }
                            tag={tag}
                          />
                        ))}
                        {c.tags.length > MAX_VISIBLE_TAGS ? (
                          <span
                            className="shrink-0 rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                            title={t("tagsOverflowTitle", {
                              count: c.tags.length - MAX_VISIBLE_TAGS,
                            })}
                          >
                            {t("tagsMore", {
                              count: c.tags.length - MAX_VISIBLE_TAGS,
                            })}
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-gray-400">{t("noTags")}</span>
                    )}
                  </td>
                  <td className={`${tdClass} font-mono text-xs`}>
                    <div>
                      {formatShortDate(
                        recentInvoiceDate(c.recentInvoice) ??
                          c.lastInvoiceDate ??
                          undefined
                      )}
                    </div>
                    <div className="text-gray-600 dark:text-gray-300">
                      {recentInvoiceAmount(c.recentInvoice) != null
                        ? formatMoney(
                            recentInvoiceAmount(c.recentInvoice),
                            locale
                          )
                        : "—"}
                    </div>
                  </td>
                  <td
                    className={`${tdClass} font-mono text-xs text-gray-800 dark:text-gray-200`}
                  >
                    {formatMoney(c.totalSales, locale)}
                  </td>
                  <td
                    className={`${tdClass} font-mono text-xs ${
                      balanceHighlight
                        ? "font-semibold text-amber-700 dark:text-amber-400"
                        : "text-gray-800 dark:text-gray-200"
                    }`}
                  >
                    {formatMoney(balance, locale)}
                  </td>
                  <td
                    className={`${tdClass} align-top font-mono text-xs text-gray-800 dark:text-gray-200`}
                  >
                    <div>{c.roCount ?? 0}</div>
                    {c.deferredServiceCount != null &&
                    c.deferredServiceCount > 0 ? (
                      <div
                        className="mt-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-400"
                        title={t("deferredTooltip", {
                          count: c.deferredServiceCount,
                        })}
                      >
                        {t("deferredShort", { count: c.deferredServiceCount })}
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </ScrollableTable>
  );
}
