"use client";

import { useTranslations } from "next-intl";

interface PrinterStatusIndicatorProps {
  connected: boolean;
}

export const PrinterStatusIndicator = ({ connected }: PrinterStatusIndicatorProps) => {
  const t = useTranslations("printing");

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
        connected
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
          : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
      }`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-500" : "bg-amber-500"}`}
      />
      {connected ? t("statusConnected") : t("statusDisconnected")}
    </span>
  );
};
