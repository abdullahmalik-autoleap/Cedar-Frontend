/**
 * Maps resolved app paths back to their `reports.*` i18n key so catalog items
 * can be displayed in the user's chosen language rather than the API-provided
 * English string.
 */
export const PATH_TO_REPORT_NAME_KEY = {
  "/reports/business-summary": "featuredBusinessSummary",
  "/reports/close-of-day": "featuredCloseDay",
  "/reports/sales": "featuredSales",
  "/reports/profitability": "featuredProfitability",
  "/reports/orders": "featuredOrders",
  "/reports/invoice-outstanding": "featuredInvoiceOutstanding",
  "/reports/accounts-receivable": "featuredAR",
  "/reports/payments": "featuredPayments",
  "/reports/taxes": "featuredTaxes",
  "/reports/tech-time": "featuredTechTime",
  "/reports/services-invoiced": "featuredServicesInvoiced",
  "/reports/deferred-services": "featuredDeferredServices",
  "/reports/commission": "featuredCommission",
  "/reports/warranties": "featuredWarranties",
  "/reports/google-reviews": "featuredGoogleReviews",
  "/reports/activity-log": "featuredActivityLog",
  "/reports/ar-movement": "featuredArMovement",
  "/reports/attendance-log": "featuredAttendance",
  "/reports/royalty-fee": "featuredRoyalty",
  "/reports/ap-movement": "featuredApMovement",
  "/reports/parts-demand": "featuredPartsDemand",
  "/work-board?view=throughput": "featuredLiveThroughput",
} as const satisfies Record<string, string>;

export type ReportNameKey = (typeof PATH_TO_REPORT_NAME_KEY)[keyof typeof PATH_TO_REPORT_NAME_KEY];

/**
 * Maps API-provided section names to their `reports.*` i18n key.
 * Falls back to the raw name when no key is found.
 */
export const SECTION_NAME_TO_KEY: Record<string, "sectionFinancial" | "sectionOperations" | "sectionActivity"> = {
  Financial: "sectionFinancial",
  Operations: "sectionOperations",
  Activity: "sectionActivity",
};

/**
 * Map legacy hash URLs from `reportsList` to App Router paths where implemented.
 */
export function legacyReportUrlToAppPath(reportUrl: string): string | null {
  const u = reportUrl.toLowerCase();
  if (u.includes("business") && u.includes("summary")) return "/reports/business-summary";
  if (u.includes("closeofday") || u.includes("endofday")) return "/reports/close-of-day";
  if (u.includes("livethroughput") || (u.includes("throughput") && u.includes("funnel"))) return "/work-board?view=throughput";
  if (u.includes("salestrend") || (u.includes("sales") && u.includes("report"))) return "/reports/sales";
  if (u.includes("profitability")) return "/reports/profitability";
  if (u.includes("getorders") || (u.includes("order") && u.includes("report"))) return "/reports/orders";
  if (u.includes("invoiceoutstanding") || u.includes("invoice") && u.includes("outstanding")) return "/reports/invoice-outstanding";
  if (u.includes("accountsreceivable") || u.includes("accounts") && u.includes("receivable")) return "/reports/accounts-receivable";
  if (u.includes("dailypayment") || u.includes("payment") && u.includes("report")) return "/reports/payments";
  if (u.includes("taxes") || u.includes("tax") && u.includes("report")) return "/reports/taxes";
  if (u.includes("techtimelog") || u.includes("tech") && u.includes("time")) return "/reports/tech-time";
  if (u.includes("service-invoiced") || u.includes("cannedservice")) return "/reports/services-invoiced";
  if (u.includes("deferred") || u.includes("declined")) return "/reports/deferred-services";
  if (u.includes("commission")) return "/reports/commission";
  if (u.includes("warranties")) return "/reports/warranties";
  if (u.includes("googlereview")) return "/reports/google-reviews";
  if (u.includes("activitylog") || (u.includes("activity") && u.includes("log"))) return "/reports/activity-log";
  if (u.includes("armovement")) return "/reports/ar-movement";
  if (u.includes("attendacelogs") || u.includes("attendance")) return "/reports/attendance-log";
  if (u.includes("royaltyfee")) return "/reports/royalty-fee";
  if (u.includes("apmovement")) return "/reports/ap-movement";
  if (u.includes("partsdemand") || (u.includes("parts") && u.includes("usage"))) return "/reports/parts-demand";
  return null;
}

function reportNameToAppPath(reportName: string): string | null {
  const n = reportName.toLowerCase();
  if (n.includes("business") && n.includes("summary")) return "/reports/business-summary";
  if (n.includes("close of day") || n.includes("end of day")) return "/reports/close-of-day";
  if (n.includes("live throughput") || n.includes("throughput funnel")) return "/work-board?view=throughput";
  if (n.includes("sales")) return "/reports/sales";
  if (n.includes("profitability")) return "/reports/profitability";
  if (n.includes("order")) return "/reports/orders";
  if (n.includes("invoice") && n.includes("outstanding")) return "/reports/invoice-outstanding";
  if (n.includes("accounts receivable") || n.includes("account receivable")) return "/reports/accounts-receivable";
  if (n.includes("payment")) return "/reports/payments";
  if (n.includes("tax")) return "/reports/taxes";
  if (n.includes("tech") && n.includes("time")) return "/reports/tech-time";
  if (n.includes("service") && n.includes("invoic")) return "/reports/services-invoiced";
  if (n.includes("deferred") || n.includes("declined")) return "/reports/deferred-services";
  if (n.includes("commission")) return "/reports/commission";
  if (n.includes("warrant")) return "/reports/warranties";
  if (n.includes("google") && n.includes("review")) return "/reports/google-reviews";
  if (n.includes("activity") && n.includes("log")) return "/reports/activity-log";
  if (n.includes("ar movement")) return "/reports/ar-movement";
  if (n.includes("attendance")) return "/reports/attendance-log";
  if (n.includes("royalty")) return "/reports/royalty-fee";
  if (n.includes("ap movement")) return "/reports/ap-movement";
  if (n.includes("parts demand") || (n.includes("parts") && n.includes("usage"))) return "/reports/parts-demand";
  return null;
}

export function resolveLegacyReportToAppPath(reportUrl: string, reportName?: string): string | null {
  const byUrl = legacyReportUrlToAppPath(reportUrl);
  if (byUrl) return byUrl;
  if (reportName) return reportNameToAppPath(reportName);
  return null;
}
