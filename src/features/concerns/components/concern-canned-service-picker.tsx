"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

interface ConcernCannedServicePickerProps {
  companyId: string | null;
  shopId: string | null;
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

export const ConcernCannedServicePicker = ({
  companyId: _companyId,
  shopId: _shopId,
  value,
  onChange,
  disabled = false,
}: ConcernCannedServicePickerProps) => {
  const t = useTranslations("catalog");
  const [search, setSearch] = useState("");

  const servicesQuery = { data: { records: [] as Array<{ _id: string; title?: string }> }, isLoading: false, isError: false };

  const records = servicesQuery.data?.records ?? [];

  function toggleService(serviceId: string, checked: boolean) {
    if (checked) {
      if (value.includes(serviceId)) return;
      onChange([...value, serviceId]);
      return;
    }
    onChange(value.filter((id) => id !== serviceId));
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {t("concernsLinkedServicesLabel")}
      </label>
      <input
        value={search}
        disabled={disabled}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t("searchCannedServicePlaceholder")}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20 disabled:cursor-not-allowed disabled:opacity-70 dark:border-navy-600 dark:bg-navy-500 dark:text-slate-100"
      />
      <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:border-navy-600 dark:bg-navy-900">
        {servicesQuery.isLoading ? (
          <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">
            {t("concernsLoadingServices")}
          </p>
        ) : null}
        {servicesQuery.isError ? (
          <p className="px-3 py-2 text-sm text-red-700 dark:text-red-400">
            {t("concernsLoadingServicesError")}
          </p>
        ) : null}
        {!servicesQuery.isLoading && !servicesQuery.isError && records.length === 0 ? (
          <p className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">{t("noResults")}</p>
        ) : null}
        {records.map((service) => (
          <label
            key={service._id}
            className="flex cursor-pointer items-center gap-2 border-b border-slate-100 px-3 py-2 text-sm text-slate-800 last:border-b-0 dark:border-navy-700 dark:text-slate-200"
          >
            <input
              type="checkbox"
              disabled={disabled}
              checked={value.includes(service._id)}
              onChange={(event) => toggleService(service._id, event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700 dark:border-navy-600"
            />
            <span>{service.title ?? service._id}</span>
          </label>
        ))}
      </div>
    </div>
  );
};
