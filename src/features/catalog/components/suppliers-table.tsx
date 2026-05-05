"use client"; // Client: interactive sort headers and row click

import { useTranslations } from "next-intl";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

import type { CatalogSupplierRow } from "@/features/catalog/lib/catalog-api-types";

// ── Types ────────────────────────────────────────────

interface SuppliersTableProps {
  records: CatalogSupplierRow[];
  sortField: string;
  sortOrder: 1 | -1;
  onSort: (field: string) => void;
  onSupplierClick: (row: CatalogSupplierRow) => void;
  loading: boolean;
  emptyHint: string | null;
}

// ── Helpers ───────────────────────────────────────────

function SortIcon({ field, sortField, sortOrder }: { field: string; sortField: string; sortOrder: 1 | -1 }) {
  if (sortField !== field) return <ArrowUpDown className="ml-1 inline-block h-3 w-3 opacity-40" strokeWidth={1.5} />;
  return sortOrder === 1
    ? <ArrowUp className="ml-1 inline-block h-3 w-3" strokeWidth={1.5} />
    : <ArrowDown className="ml-1 inline-block h-3 w-3" strokeWidth={1.5} />;
}

function SortTh({
  field, label, sortField, sortOrder, onSort,
}: { field: string; label: string; sortField: string; sortOrder: 1 | -1; onSort: (f: string) => void }) {
  return (
    <th
      scope="col"
      className="cursor-pointer select-none whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
      onClick={() => onSort(field)}
    >
      {label}
      <SortIcon field={field} sortField={sortField} sortOrder={sortOrder} />
    </th>
  );
}

function SupplierTypeBadge({ type, archive }: { type?: string; archive?: boolean }) {
  if (archive) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        Internal Archive
      </span>
    );
  }
  if (type === "online" || type === "Online") {
    return (
      <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-400">
        Online ordering
      </span>
    );
  }
  if (type === "sublet") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
        Sublet
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      Internal
    </span>
  );
}

function formatCurrency(value?: number): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SkeletonRow() {
  return (
    <tr className="border-t border-slate-100 dark:border-[#1A2234]">
      {Array.from({ length: 9 }).map((_, i) => (
        <td key={i} className="px-3 py-2">
          <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        </td>
      ))}
    </tr>
  );
}

// ── Component ────────────────────────────────────────

export const SuppliersTable = ({
  records,
  sortField,
  sortOrder,
  onSort,
  onSupplierClick,
  loading,
  emptyHint,
}: SuppliersTableProps) => {
  const t = useTranslations("catalog");

  const primaryPhone = (row: CatalogSupplierRow): string => {
    const contacts = row.contacts?.contactInfo ?? [];
    const phone = contacts.find((c) => {
      const parsed = typeof c === "string" ? null : c;
      return parsed?.contactType === "mobile" || parsed?.contactType === "landline";
    });
    if (!phone || typeof phone === "string") return "—";
    return phone.value || "—";
  };

  const primaryEmail = (row: CatalogSupplierRow): string => {
    const contacts = row.contacts?.contactInfo ?? [];
    const email = contacts.find((c) => {
      const parsed = typeof c === "string" ? null : c;
      return parsed?.contactType === "email";
    });
    if (!email || typeof email === "string") return "—";
    return email.value || "—";
  };

  const paymentTerm = (row: CatalogSupplierRow): string => {
    return row.accPayableTerm?.name ?? row.accPayableTerm?.type ?? "—";
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-sm" aria-label={t("suppliersTableLabel")}>
        <thead>
          <tr className="bg-slate-50 dark:bg-[#1A2234]">
            <SortTh field="type" label={t("supplierColType")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
            <SortTh field="name" label={t("supplierColDisplayName")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
            <SortTh field="createdAt" label={t("supplierColCreatedDate")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
            <th scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("supplierColAccountNumber")}
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("supplierColWebsiteUrl")}
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("supplierColPrimaryPhone")}
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("supplierColPrimaryEmail")}
            </th>
            <th scope="col" className="whitespace-nowrap px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("supplierColPaymentTerms")}
            </th>
            <SortTh field="amountOverDue" label={t("supplierColAmountOverdue")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
            <SortTh field="amountPayable" label={t("supplierColAmountPayable")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
            <SortTh field="lastOrderAt" label={t("supplierColLastOrderDate")} sortField={sortField} sortOrder={sortOrder} onSort={onSort} />
          </tr>
        </thead>
        <tbody>
          {loading && records.length === 0
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
            : null}

          {!loading && records.length === 0 && emptyHint ? (
            <tr>
              <td colSpan={11} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {emptyHint}
              </td>
            </tr>
          ) : null}

          {records.map((row) => (
            <tr
              key={row._id}
              className="cursor-pointer border-t border-slate-100 transition-colors hover:bg-slate-50 dark:border-[#1A2234] dark:hover:bg-[#1A2234]"
              onClick={() => onSupplierClick(row)}
            >
              <td className="px-3 py-2">
                <SupplierTypeBadge type={row.type} archive={row.archive} />
              </td>
              <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                {row.name ?? row.supplierName ?? "—"}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {formatDate(row.createdAt)}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {row.accountNumber || "—"}
              </td>
              <td className="max-w-[160px] truncate px-3 py-2 text-xs text-teal-700 underline dark:text-teal-400">
                {row.url ? (
                  <a href={row.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                    {row.url}
                  </a>
                ) : "—"}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {primaryPhone(row)}
              </td>
              <td className="px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                {primaryEmail(row)}
              </td>
              <td className="px-3 py-2 text-xs text-slate-700 dark:text-slate-300">
                {paymentTerm(row)}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {formatCurrency(row.amountOverDue)}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {formatCurrency(row.amountPayable)}
              </td>
              <td className="px-3 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">
                {formatDate(row.lastOrderAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
