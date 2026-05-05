"use client";

import { useTranslations } from "next-intl";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");
  const publicMessage = process.env.NODE_ENV === "development" ? error.message : t("error");

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center bg-slate-50 px-4 py-12 font-sans text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <h1 className="text-lg font-semibold">{t("error")}</h1>
      <p className="mt-2 max-w-md text-center text-sm text-gray-600 dark:text-gray-400">
        {publicMessage || t("error")}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
      >
        {t("retry")}
      </button>
    </div>
  );
}
