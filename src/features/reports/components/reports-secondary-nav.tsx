"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { BarChart3 } from "lucide-react";
import { useEffect, useState } from "react";

import { toError } from "@/shared/lib/to-error";
import { useLocation } from "@/shared/providers/location-provider";

import { useReportsCatalog } from "../hooks/use-reports-catalog";
import { PATH_TO_REPORT_NAME_KEY, SECTION_NAME_TO_KEY, resolveLegacyReportToAppPath } from "../lib/legacy-report-route";

const ALWAYS_VISIBLE_SECTIONS = [
  {
    headingKey: "sectionFinancial" as const,
    links: [{ href: "/reports/close-of-day", titleKey: "featuredCloseDay" as const }],
  },
  {
    headingKey: "sectionOperations" as const,
    links: [
      { href: "/reports/parts-demand", titleKey: "featuredPartsDemand" as const },
    ],
  },
  {
    headingKey: "sectionActivity" as const,
    links: [{ href: "/reports/activity-log", titleKey: "featuredActivityLog" as const }],
  },
];

export const ReportsSecondaryNav = () => {
  const t = useTranslations("reports");
  const tSidebar = useTranslations("sidebar");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { selectedCompanyId, selectedShopId, loading: locationLoading } = useLocation();
  const catalog = useReportsCatalog(selectedCompanyId, selectedShopId, locationLoading);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const query = searchParams.toString();
  const withQuery = (href: string) => (query ? `${href}?${query}` : href);

  return (
    <aside
      className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-900 lg:sticky lg:top-4"
      data-testid="reports-secondary-nav"
    >
      <div className="mb-3 space-y-2">
        <Link
          href={withQuery("/reports/dashboard")}
          className="flex items-center gap-2.5 rounded-lg border border-gray-200 bg-slate-50 px-2.5 py-2 text-left transition hover:border-teal-400 hover:bg-teal-50 dark:border-gray-700 dark:bg-gray-800/70 dark:hover:border-teal-500 dark:hover:bg-teal-900/20"
        >
          <BarChart3 className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{t("dashboardTitle")}</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">{t("dashboardSubtitle")}</p>
          </div>
        </Link>
        <Link
          href={withQuery("/reports/year-over-year")}
          className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition hover:border-teal-400 hover:bg-teal-50 dark:hover:border-teal-500 dark:hover:bg-teal-900/20 ${
            pathname === "/reports/year-over-year"
              ? "border-teal-300 bg-teal-50 dark:border-teal-600 dark:bg-teal-900/25"
              : "border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
          }`}
        >
          <BarChart3 className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-400" strokeWidth={1.5} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{t("yoyNavTitle")}</p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">{t("yoyNavSubtitle")}</p>
          </div>
        </Link>
      </div>

      {!isHydrated || locationLoading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("catalogLoading")}</p>
      ) : !selectedShopId ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("pickShop")}</p>
      ) : catalog.isLoading ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("catalogLoading")}</p>
      ) : catalog.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {t("catalogError", { message: toError(catalog.error)?.message ?? "Unknown error" })}
        </div>
      ) : !catalog.data?.length ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("catalogEmpty")}</p>
      ) : (
        <nav aria-label={t("catalogHeading")} className="space-y-4">
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {t("alwaysAvailableHeading")}
            </h3>
            <div className="space-y-3">
              {ALWAYS_VISIBLE_SECTIONS.map((section) => (
                <div key={section.headingKey}>
                  <h4 className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                    {t(section.headingKey)}
                  </h4>
                  <ul className="space-y-1">
                    {section.links.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <li key={link.href}>
                          <Link
                            href={withQuery(link.href)}
                            className={`block rounded-md px-2 py-1.5 text-sm transition ${
                              isActive
                                ? "bg-teal-50 font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-300"
                                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            }`}
                          >
                            {t(link.titleKey)}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {catalog.data
            .slice()
            .sort((a, b) => a.position - b.position)
            .map((section) => {
              const sectionKey = SECTION_NAME_TO_KEY[section.name];
              return (
                <div key={section._id}>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {sectionKey ? t(sectionKey) : section.name}
                  </h3>
                  <ul className="space-y-1">
                    {section.reports.map((report) => {
                      const path = resolveLegacyReportToAppPath(report.reportUrl, report.reportName);
                      if (!path) {
                        return (
                          <li key={report._id}>
                            <span className="block rounded-md px-2 py-1.5 text-sm text-gray-400 dark:text-gray-500">
                              {report.reportName}
                            </span>
                          </li>
                        );
                      }

                      if (
                        path === "/reports/close-of-day" ||
                        path === "/reports/parts-demand"
                      ) {
                        return null;
                      }

                      const nameKey = PATH_TO_REPORT_NAME_KEY[path as keyof typeof PATH_TO_REPORT_NAME_KEY];
                      const isActive = pathname === path;
                      return (
                        <li key={report._id}>
                          <Link
                            href={withQuery(path)}
                            className={`block rounded-md px-2 py-1.5 text-sm transition ${
                              isActive
                                ? "bg-teal-50 font-medium text-teal-800 dark:bg-teal-900/30 dark:text-teal-300"
                                : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            }`}
                          >
                            {nameKey ? t(nameKey) : report.reportName}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
        </nav>
      )}
    </aside>
  );
};
