"use client";

import { useTranslations } from "next-intl";

import { useEstimateFinancials } from "../hooks/use-estimate-financials";

import { RoAuthorizationsSection } from "./ro-authorizations-section";
import { RoFinancialSummarySection } from "./ro-financial-summary-section";
import { RoProfitabilitySection } from "./ro-profitability-section";

interface RoFinancialsTabProps {
  estimateId: string;
  companyId: string | null;
  shopId: string | null;
}

export const RoFinancialsTab = ({
  estimateId,
  companyId,
  shopId,
}: RoFinancialsTabProps) => {
  const t = useTranslations("repairOrders.create.financials");
  const { estimate, payments, creditMemos, isLoading, isError } = useEstimateFinancials({
    estimateId,
    companyId,
    shopId,
    enabled: true,
  });

  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        {t("loading")}
      </div>
    );
  }

  if (isError || estimate == null) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-xs dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        {t("loadError")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <RoAuthorizationsSection
        estimate={estimate}
        labels={{
          title: t("authorizations.title"),
          subtitle: t("authorizations.subtitle"),
          statusAuthorized: t("authorizations.statusAuthorized"),
          statusPending: t("authorizations.statusPending"),
          overallAuthorized: t("authorizations.overallAuthorized"),
          overallPending: t("authorizations.overallPending"),
          serviceColumn: t("authorizations.serviceColumn"),
          stateColumn: t("authorizations.stateColumn"),
          byColumn: t("authorizations.byColumn"),
          atColumn: t("authorizations.atColumn"),
          noServices: t("authorizations.noServices"),
          historyTitle: t("authorizations.historyTitle"),
          unknown: t("authorizations.unknown"),
        }}
      />
      <RoFinancialSummarySection
        estimate={estimate}
        payments={payments}
        creditMemos={creditMemos}
        labels={{
          title: t("summary.title"),
          subtitle: t("summary.subtitle"),
          parts: t("summary.parts"),
          labor: t("summary.labor"),
          tires: t("summary.tires"),
          other: t("summary.other"),
          sublet: t("summary.sublet"),
          discount: t("summary.discount"),
          fees: t("summary.fees"),
          tax: t("summary.tax"),
          total: t("summary.total"),
          paid: t("summary.paid"),
          balance: t("summary.balance"),
          payments: t("summary.payments"),
          creditMemos: t("summary.creditMemos"),
        }}
      />
      <RoProfitabilitySection
        estimate={estimate}
        labels={{
          title: t("profitability.title"),
          subtitle: t("profitability.subtitle"),
          revenue: t("profitability.revenue"),
          cost: t("profitability.cost"),
          grossProfit: t("profitability.grossProfit"),
          grossMargin: t("profitability.grossMargin"),
          partsMargin: t("profitability.partsMargin"),
          laborMargin: t("profitability.laborMargin"),
          tireMargin: t("profitability.tireMargin"),
        }}
      />
    </div>
  );
};
