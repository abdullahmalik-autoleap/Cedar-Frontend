"use client";



import { Button } from "@/shared/components/ui/button";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { useLocation } from "@/shared/providers/location-provider";
import { toError } from "@/shared/lib/to-error";

import { useReportsCatalog } from "../hooks/use-reports-catalog";
import { PATH_TO_REPORT_NAME_KEY, SECTION_NAME_TO_KEY, legacyReportUrlToAppPath } from "../lib/legacy-report-route";
import { stripHtmlToText } from "../lib/strip-html";

const FEATURED_PATHS = [
  { href: "/reports/business-summary", titleKey: "featuredBusinessSummary" as const, testId: "reports-nav-business-summary" as const },
  { href: "/reports/close-of-day", titleKey: "featuredCloseDay" as const, testId: "reports-nav-close-day" as const },
  { href: "/reports/sales", titleKey: "featuredSales" as const, testId: "reports-nav-sales" as const },
  { href: "/reports/year-over-year", titleKey: "featuredYoy" as const, testId: "reports-nav-yoy" as const },
  { href: "/reports/profitability", titleKey: "featuredProfitability" as const, testId: "reports-nav-profitability" as const },
  { href: "/reports/orders", titleKey: "featuredOrders" as const, testId: "reports-nav-orders" as const },
  { href: "/reports/payments", titleKey: "featuredPayments" as const, testId: "reports-nav-payments" as const },
  { href: "/reports/taxes", titleKey: "featuredTaxes" as const, testId: "reports-nav-taxes" as const },
  { href: "/reports/tech-time", titleKey: "featuredTechTime" as const, testId: "reports-nav-tech-time" as const },
  { href: "/reports/services-invoiced", titleKey: "featuredServicesInvoiced" as const, testId: "reports-nav-services-invoiced" as const },
  { href: "/reports/parts-demand", titleKey: "featuredPartsDemand" as const, testId: "reports-nav-parts-demand" as const },
  { href: "/reports/invoice-outstanding", titleKey: "featuredInvoiceOutstanding" as const, testId: "reports-nav-invoice-outstanding" as const },
  { href: "/reports/accounts-receivable", titleKey: "featuredAR" as const, testId: "reports-nav-ar" as const },
  { href: "/reports/commission", titleKey: "featuredCommission" as const, testId: "reports-nav-commission" as const },
  { href: "/reports/warranties", titleKey: "featuredWarranties" as const, testId: "reports-nav-warranties" as const },
  { href: "/reports/google-reviews", titleKey: "featuredGoogleReviews" as const, testId: "reports-nav-google-reviews" as const },
  { href: "/reports/ar-movement", titleKey: "featuredArMovement" as const, testId: "reports-nav-ar-movement" as const },
  { href: "/reports/attendance-log", titleKey: "featuredAttendance" as const, testId: "reports-nav-attendance-log" as const },
  { href: "/reports/royalty-fee", titleKey: "featuredRoyalty" as const, testId: "reports-nav-royalty-fee" as const },
  { href: "/reports/ap-movement", titleKey: "featuredApMovement" as const, testId: "reports-nav-ap-movement" as const },
];

export const ReportsHub = () => {
  const t = useTranslations("reports");
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const catalog = useReportsCatalog(selectedCompanyId, selectedShopId, locationLoading);

  return (
    <div data-testid="reports-hub">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("hubTitle")}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("hubSubtitle")}</p>
      </header>

      <section className="mb-8" aria-labelledby="reports-featured-heading">
        <h2 id="reports-featured-heading" className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
          {t("featuredHeading")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {FEATURED_PATHS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                data-testid={item.testId}
                className="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-teal-500"
              >
                <span className="font-medium text-teal-800 dark:text-teal-300">{t(item.titleKey)}</span>
                <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{t("featuredOpen")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="reports-catalog-heading">
        <h2 id="reports-catalog-heading" className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
          {t("catalogHeading")}
        </h2>
        {!selectedShopId ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("pickShop")}</p>
        ) : catalog.isLoading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("catalogLoading")}</p>
        ) : catalog.error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            <p>{t("catalogError", { message: toError(catalog.error)?.message ?? "Unknown error" })}</p>
            <Button type="button" variant="primary" size="sm" className="mt-2" onClick={() => void catalog.refetch()}>{t("retry")}</Button>
          </div>
        ) : !catalog.data?.length ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("catalogEmpty")}</p>
        ) : (
          <div className="space-y-6">
            {catalog.data
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((section) => {
                const sectionKey = SECTION_NAME_TO_KEY[section.name];
                return (
                  <div key={section._id}>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      {sectionKey ? t(sectionKey) : section.name}
                    </h3>
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {section.reports.map((r) => {
                        const path = legacyReportUrlToAppPath(r.reportUrl);
                        const nameKey = path ? PATH_TO_REPORT_NAME_KEY[path as keyof typeof PATH_TO_REPORT_NAME_KEY] : undefined;
                        const desc = r.reportDescription ? stripHtmlToText(r.reportDescription) : "";
                        const inner = (
                          <>
                            <span className="font-medium text-gray-900 dark:text-gray-100">{nameKey ? t(nameKey) : r.reportName}</span>
                          {desc ? (
                            <span className="mt-1 line-clamp-2 block text-xs text-gray-500 dark:text-gray-400">
                              {desc}
                            </span>
                          ) : null}
                          {!path ? (
                            <span className="mt-2 block text-xs text-amber-700 dark:text-amber-300">
                              {t("catalogSoon")}
                            </span>
                          ) : null}
                        </>
                      );
                      return (
                        <li key={r._id}>
                          {path ? (
                            <Link
                              href={path}
                              className="block h-full rounded-lg border border-gray-200 bg-white p-3 text-left shadow-sm transition hover:border-teal-500 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-teal-500"
                            >
                              {inner}
                            </Link>
                          ) : (
                            <div className="block h-full rounded-lg border border-dashed border-gray-200 bg-white/60 p-3 dark:border-gray-700 dark:bg-gray-900/60">
                              {inner}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
