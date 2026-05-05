"use client";

import { useTranslations } from "next-intl";

export const CommandCenterLoadingFallback = () => {
  const t = useTranslations("commandCenter");

  return <div className="p-6 text-sm text-slate-500 dark:text-slate-400">{t("pageLoading")}</div>;
};
