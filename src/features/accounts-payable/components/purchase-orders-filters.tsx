"use client";

import { useTranslations } from "next-intl";

import type { OrderSource } from "@/features/accounts-payable/types";

import { OrderSourceControl } from "./order-source-control";

interface PurchaseOrdersFiltersProps {
  orderSource: OrderSource;
  onOrderSourceChange: (v: OrderSource) => void;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  payableStatusFilter: string;
  onPayableStatusFilterChange: (v: string) => void;
  itemTypeFilter: string;
  onItemTypeFilterChange: (v: string) => void;
  disabled?: boolean;
}

export const PurchaseOrdersFilters = ({
  orderSource,
  onOrderSourceChange,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  payableStatusFilter,
  onPayableStatusFilterChange,
  itemTypeFilter,
  onItemTypeFilterChange,
  disabled,
}: PurchaseOrdersFiltersProps) => {
  const t = useTranslations("accountsPayable");
  const showItemType = orderSource !== "online";

  return (
    <div className="flex flex-col gap-4">
      <OrderSourceControl value={orderSource} onChange={onOrderSourceChange} disabled={disabled} />
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
      <div className="min-w-0 flex-1 md:max-w-xs">
        <label htmlFor="ap-po-search" className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
          {t("searchLabel")}
        </label>
        <input
          id="ap-po-search"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("searchPlaceholder")}
          disabled={disabled}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        />
      </div>
      <div>
        <label htmlFor="ap-po-status" className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
          {t("filterPoStatus")}
        </label>
        <select
          id="ap-po-status"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          disabled={disabled}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        >
          <option value="">{t("filterAll")}</option>
          <option value="draft">{t("poStatusDraft")}</option>
          <option value="ordered">{t("poStatusOrdered")}</option>
          <option value="received">{t("poStatusReceived")}</option>
        </select>
      </div>
      <div>
        <label
          htmlFor="ap-po-payable"
          className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400"
        >
          {t("filterPayableStatus")}
        </label>
        <select
          id="ap-po-payable"
          value={payableStatusFilter}
          onChange={(e) => onPayableStatusFilterChange(e.target.value)}
          disabled={disabled}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
        >
          <option value="">{t("filterAll")}</option>
          <option value="Not Due">{t("payableNotDue")}</option>
          <option value="Overdue">{t("payableOverdue")}</option>
        </select>
      </div>
      {showItemType ? (
        <div className="min-w-0 flex-1 md:max-w-[200px]">
          <label
            htmlFor="ap-po-item-type"
            className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400"
          >
            {t("filterItemType")}
          </label>
          <input
            id="ap-po-item-type"
            type="text"
            value={itemTypeFilter}
            onChange={(e) => onItemTypeFilterChange(e.target.value)}
            placeholder={t("filterItemTypePlaceholder")}
            disabled={disabled}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
          />
        </div>
      ) : null}
      </div>
    </div>
  );
};
