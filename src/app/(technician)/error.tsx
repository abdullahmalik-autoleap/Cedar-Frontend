"use client";

import { useTranslations } from "next-intl";

interface TechnicianErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function TechnicianError({ error, reset }: TechnicianErrorProps) {
  const t = useTranslations("common");
  const publicMessage =
    process.env.NODE_ENV === "development" ? error.message : t("unexpectedLoadError");

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("technicianErrorTitle")}</h2>
      <p className="max-w-xl text-sm text-gray-600 dark:text-gray-400">{publicMessage}</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500"
      >
        {t("retry")}
      </button>
    </div>
  );
}
