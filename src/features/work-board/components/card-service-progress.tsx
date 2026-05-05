import { Wrench, ClipboardCheck, Package, Clock } from "lucide-react";
import { useTranslations } from "next-intl";

import { defaultLocale, getCurrencyCode } from "@/i18n/config";

interface CardServiceProgressProps {
  totalServices: number;
  completedServices: number;
  totalInspections: number;
  completedInspections: number;
  itemOrdered: number;
  itemDelivered: number;
  billableHours: number;
  total: number;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat(defaultLocale, {
    style: "currency",
    currency: getCurrencyCode(defaultLocale),
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export const CardServiceProgress = ({
  totalServices,
  completedServices,
  totalInspections,
  completedInspections,
  itemOrdered,
  itemDelivered,
  billableHours,
  total,
}: CardServiceProgressProps) => {
  const t = useTranslations("workBoard");

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
      {totalServices > 0 && (
        <span className="flex items-center gap-1" title={t("servicesTooltip", { completed: completedServices, total: totalServices })}>
          <Wrench className="h-3 w-3" strokeWidth={1.5} />
          {completedServices},{totalServices}
        </span>
      )}
      {totalInspections > 0 && (
        <span className="flex items-center gap-1" title={t("inspectionsTooltip", { completed: completedInspections, total: totalInspections })}>
          <ClipboardCheck className="h-3 w-3" strokeWidth={1.5} />
          {completedInspections},{totalInspections}
        </span>
      )}
      {itemOrdered > 0 && (
        <span className="flex items-center gap-1" title={t("partsTooltip", { delivered: itemDelivered, ordered: itemOrdered })}>
          <Package className="h-3 w-3" strokeWidth={1.5} />
          {itemDelivered}/{itemOrdered}
        </span>
      )}
      {billableHours > 0 && (
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" strokeWidth={1.5} />
          {billableHours.toFixed(1)}
        </span>
      )}
      {total > 0 && (
        <span className="ml-auto font-mono text-xs font-medium text-gray-700 dark:text-gray-300">
          {formatMoney(total)}
        </span>
      )}
    </div>
  );
};
