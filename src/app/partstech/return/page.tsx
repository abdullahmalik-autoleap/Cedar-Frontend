"use client"; // Client: reads URL params, auto-closes tab

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * Lightweight landing page that PartsTech redirects to after cart submission.
 * It attempts to close itself (works when this tab was opened via window.open).
 * If it can't close, it shows a message telling the user to go back to the
 * Create RO tab — the parts have already been saved by the backend callback.
 */
export default function PartsTechReturnPage() {
  const t = useTranslations("partstech");
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? params.get("cid") ?? "";

  useEffect(() => {
    const allParams: Record<string, string> = {};
    params.forEach((value, key) => {
      allParams[key] = value;
    });
    console.warn("[PartsTech-return] URL params:", allParams);
    console.warn("[PartsTech-return] full URL:", window.location.href);

    try {
      localStorage.setItem("partsTechReturnDebug", JSON.stringify({
        url: window.location.href,
        params: allParams,
        timestamp: Date.now(),
      }));
    } catch { /* localStorage unavailable */ }

    window.close();
  }, [params]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50">
          <svg
            className="h-6 w-6 text-teal-700"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="mb-2 text-lg font-semibold text-slate-900">{t("returnTitle")}</h1>
        <p className="mb-6 text-sm text-slate-500">
          {orderId ? t("returnDescriptionWithOrder", { orderId }) : t("returnDescriptionWithoutOrder")}
        </p>
        <button
          type="button"
          onClick={() => window.close()}
          className="rounded-full bg-teal-700 px-6 py-2 text-sm font-semibold text-white shadow-xs hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-200 focus:ring-offset-2"
        >
          {t("returnCloseTab")}
        </button>
      </div>
    </div>
  );
}
