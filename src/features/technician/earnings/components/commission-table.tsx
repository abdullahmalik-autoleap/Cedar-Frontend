"use client"; // Client: uses useState for date filters + useQuery for commission data

import { useState } from "react";
import { DollarSign } from "lucide-react";
import { useTranslations } from "next-intl";

import { useTechCommissions } from "../hooks/use-tech-commissions";

// ── Component ────────────────────────────────────────

export const CommissionTable = () => {
  const t = useTranslations("techCommissions");

  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);

  const [startDate, setStartDate] = useState(
    thirtyDaysAgo.toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(now.toISOString().slice(0, 10));

  const { data, isLoading, isError, refetch } = useTechCommissions(
    1,
    10,
    startDate,
    endDate
  );

  const commissions = data?.commissionResponse ?? [];

  return (
    <div className="p-4">
      {/* Date range filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div>
          <label
            htmlFor="commission-start"
            className="block text-xs font-medium text-slate-700"
          >
            {t("from")}
          </label>
          <input
            id="commission-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-0.5 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-teal-700 focus:border-2 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="commission-end"
            className="block text-xs font-medium text-slate-700"
          >
            {t("to")}
          </label>
          <input
            id="commission-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-0.5 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-teal-700 focus:border-2 focus:outline-none"
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-700" />
        </div>
      )}

      {isError && (
        <div className="py-8 text-center">
          <p className="text-sm text-slate-700">
            {t("loadError")}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-2 text-sm font-medium text-teal-700 hover:brightness-90"
          >
            {t("retry")}
          </button>
        </div>
      )}

      {!isLoading && !isError && commissions.length === 0 && (
        <div className="py-8 text-center">
          <DollarSign className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm text-slate-400">
            {t("noCommissions")}
          </p>
        </div>
      )}

      {!isLoading &&
        commissions.length > 0 &&
        commissions.map((record, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <p className="text-sm text-slate-700">
              {t("commissionData")}
            </p>
            <pre className="mt-2 max-h-48 overflow-auto rounded bg-slate-50 p-2 text-xs text-slate-700">
              {JSON.stringify(record, null, 2)}
            </pre>
          </div>
        ))}
    </div>
  );
};
