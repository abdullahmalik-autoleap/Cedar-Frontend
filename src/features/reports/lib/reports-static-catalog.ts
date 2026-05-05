/**
 * Static report catalog — source of truth for all three nav variants.
 * Reports without an implemented app path are marked locked.
 */

export type ReportGroup =
  | "Overview"
  | "Sales & Revenue"
  | "Invoicing & Payments"
  | "Taxes & Accounting"
  | "Inventory"
  | "People"
  | "Service Quality";

export interface ReportEntry {
  id: string;
  name: string;
  /** App Router path. null = not yet implemented → locked. */
  path: string | null;
  description: string;
  group: ReportGroup;
  /** Lucide icon name for this report */
  icon: string;
  /** Shown with teal-tint "featured" treatment in the hub */
  featured?: true;
  locked?: true;
}

export interface ReportGroupMeta {
  group: ReportGroup;
  /** Lucide icon name for the group header */
  icon: string;
}

export const REPORT_GROUP_META: ReportGroupMeta[] = [
  { group: "Overview", icon: "LayoutDashboard" },
  { group: "Sales & Revenue", icon: "TrendingUp" },
  { group: "Invoicing & Payments", icon: "Receipt" },
  { group: "Taxes & Accounting", icon: "Percent" },
  { group: "Inventory", icon: "Boxes" },
  { group: "People", icon: "Users" },
  { group: "Service Quality", icon: "BadgeCheck" },
];

export const REPORTS_CATALOG: ReportEntry[] = [
  // ── Overview ────────────────────────────────────────────
  {
    id: "dashboard",
    name: "Reporting Dashboard",
    path: "/reports/dashboard",
    description: "High-level KPIs and shop performance at a glance.",
    group: "Overview",
    icon: "LayoutDashboard",
    featured: true,
  },
  {
    id: "year-over-year",
    name: "Year over year",
    path: "/reports/year-over-year",
    description: "Compare revenue and volume across calendar years.",
    group: "Overview",
    icon: "CalendarRange",
    featured: true,
  },

  // ── Sales & Revenue ──────────────────────────────────────
  {
    id: "sales",
    name: "Sales",
    path: "/reports/sales",
    description: "Total sales by period, service type, and source.",
    group: "Sales & Revenue",
    icon: "TrendingUp",
  },
  {
    id: "sales-report",
    name: "Sales Report",
    path: "/reports/sales",
    description: "Detailed sales breakdown with line-item totals.",
    group: "Sales & Revenue",
    icon: "FileBarChart",
  },
  {
    id: "sales-over-period",
    name: "Sales over Period",
    path: null,
    description: "Revenue trend over a custom date range.",
    group: "Sales & Revenue",
    icon: "LineChart",
    locked: true,
  },
  {
    id: "sales-by-sales-group",
    name: "Sales by Sales Group",
    path: null,
    description: "Revenue segmented by each sales group.",
    group: "Sales & Revenue",
    icon: "GroupIcon",
    locked: true,
  },
  {
    id: "sales-by-service-writer",
    name: "Sales by Service Writer",
    path: null,
    description: "Sales totals attributed to each service advisor.",
    group: "Sales & Revenue",
    icon: "UserCheck",
    locked: true,
  },
  {
    id: "profitability",
    name: "Profitability",
    path: "/reports/profitability",
    description: "Gross profit margins by job, part, and labor.",
    group: "Sales & Revenue",
    icon: "CircleDollarSign",
  },
  {
    id: "services-invoiced",
    name: "Services invoiced",
    path: "/reports/services-invoiced",
    description: "All invoiced services over a selected period.",
    group: "Sales & Revenue",
    icon: "ClipboardList",
  },
  {
    id: "items-sold",
    name: "Items sold",
    path: null,
    description: "Parts and products sold with quantities and totals.",
    group: "Sales & Revenue",
    icon: "ShoppingCart",
    locked: true,
  },
  {
    id: "fee",
    name: "Fee",
    path: null,
    description: "Shop and service fees collected over a period.",
    group: "Sales & Revenue",
    icon: "Tag",
    locked: true,
  },
  {
    id: "discount",
    name: "Discount",
    path: null,
    description: "Discounts applied across all orders and lines.",
    group: "Sales & Revenue",
    icon: "BadgePercent",
    locked: true,
  },
  {
    id: "commission",
    name: "Commission Report",
    path: "/reports/commission",
    description: "Employee commission totals for a pay period.",
    group: "Sales & Revenue",
    icon: "Award",
  },
  {
    id: "royalty",
    name: "Royalty",
    path: "/reports/royalty-fee",
    description: "Franchise royalty fees owed and remitted.",
    group: "Sales & Revenue",
    icon: "Crown",
  },
  {
    id: "ati-report",
    name: "ATI Report",
    path: null,
    description: "ATI-format export for accounting integrations.",
    group: "Sales & Revenue",
    icon: "FileOutput",
    locked: true,
  },
  {
    id: "business-summary",
    name: "Business Summary",
    path: "/reports/business-summary",
    description: "Single-page shop performance overview.",
    group: "Sales & Revenue",
    icon: "BarChart3",
  },

  // ── Invoicing & Payments ─────────────────────────────────
  {
    id: "orders",
    name: "Orders",
    path: "/reports/orders",
    description: "All repair orders with status and totals.",
    group: "Invoicing & Payments",
    icon: "FileText",
  },
  {
    id: "invoice-outstanding",
    name: "Outstanding invoices",
    path: "/reports/invoice-outstanding",
    description: "Open invoices with age and balance due.",
    group: "Invoicing & Payments",
    icon: "FileClock",
  },
  {
    id: "unfinalized-invoices",
    name: "Unfinalized Invoices",
    path: null,
    description: "Invoices not yet finalized or sent to customer.",
    group: "Invoicing & Payments",
    icon: "FilePen",
    locked: true,
  },
  {
    id: "customer-aging",
    name: "Customer aging",
    path: null,
    description: "Outstanding balances bucketed by days overdue.",
    group: "Invoicing & Payments",
    icon: "Clock",
    locked: true,
  },
  {
    id: "ar-movement",
    name: "AR movement",
    path: "/reports/ar-movement",
    description: "Accounts receivable changes over a date range.",
    group: "Invoicing & Payments",
    icon: "ArrowRightLeft",
  },
  {
    id: "deferred-services",
    name: "Deferred Services Report",
    path: "/reports/deferred-services",
    description: "Services recommended but not approved by customers.",
    group: "Invoicing & Payments",
    icon: "Pause",
  },
  {
    id: "deferred-declined",
    name: "Deferred and Declined Services Report",
    path: "/reports/deferred-services",
    description: "Declined and deferred work for follow-up.",
    group: "Invoicing & Payments",
    icon: "Ban",
  },
  {
    id: "payments",
    name: "All payments",
    path: "/reports/payments",
    description: "Every payment collected across all methods.",
    group: "Invoicing & Payments",
    icon: "CreditCard",
  },
  {
    id: "daily-payments",
    name: "Daily payments",
    path: "/reports/payments",
    description: "Payment totals grouped by day.",
    group: "Invoicing & Payments",
    icon: "CalendarCheck",
  },
  {
    id: "cash-drawer",
    name: "Cash drawer",
    path: null,
    description: "Cash-in / cash-out reconciliation per drawer session.",
    group: "Invoicing & Payments",
    icon: "Landmark",
    locked: true,
  },
  {
    id: "payments-report",
    name: "Payments Report",
    path: "/reports/payments",
    description: "Full payment register with method and reference.",
    group: "Invoicing & Payments",
    icon: "Receipt",
  },
  {
    id: "close-of-day",
    name: "Close of Day Reconciliation",
    path: "/reports/close-of-day",
    description: "End-of-day cash and payment reconciliation.",
    group: "Invoicing & Payments",
    icon: "SunMoon",
  },
  {
    id: "daily-closing",
    name: "Daily Closing Report",
    path: "/reports/close-of-day",
    description: "Daily summary for closing out the register.",
    group: "Invoicing & Payments",
    icon: "CalendarOff",
  },

  // ── Taxes & Accounting ───────────────────────────────────
  {
    id: "tax-rates",
    name: "Tax summary — Rates",
    path: "/reports/taxes",
    description: "Tax collected grouped by rate and jurisdiction.",
    group: "Taxes & Accounting",
    icon: "Percent",
  },
  {
    id: "tax-items",
    name: "Tax summary — Items",
    path: "/reports/taxes",
    description: "Taxable line items and the tax applied to each.",
    group: "Taxes & Accounting",
    icon: "ListOrdered",
  },
  {
    id: "autoleap-exports",
    name: "AutoLeap Exports",
    path: null,
    description: "Data exports for accounting software integration.",
    group: "Taxes & Accounting",
    icon: "Download",
    locked: true,
  },

  // ── Inventory ────────────────────────────────────────────
  {
    id: "parts-demand",
    name: "Parts Demand & Usage",
    path: "/reports/parts-demand",
    description: "Parts ordered and used across all jobs.",
    group: "Inventory",
    icon: "Boxes",
  },
  {
    id: "inventory-activity",
    name: "Inventory activity",
    path: null,
    description: "Stock additions, removals, and adjustments.",
    group: "Inventory",
    icon: "Activity",
    locked: true,
  },
  {
    id: "inventory-level",
    name: "Inventory level",
    path: null,
    description: "Current on-hand quantity per part number.",
    group: "Inventory",
    icon: "PackageSearch",
    locked: true,
  },
  {
    id: "unused-inventory",
    name: "Unused inventory",
    path: null,
    description: "Parts with no movement over a selected period.",
    group: "Inventory",
    icon: "PackageX",
    locked: true,
  },
  {
    id: "items-movement",
    name: "Items movement",
    path: null,
    description: "All stock in/out transactions for a date range.",
    group: "Inventory",
    icon: "ArrowLeftRight",
    locked: true,
  },
  {
    id: "warranties",
    name: "Warranties",
    path: "/reports/warranties",
    description: "Warranty claims filed and resolution status.",
    group: "Inventory",
    icon: "ShieldCheck",
  },
  {
    id: "supplier",
    name: "Supplier",
    path: null,
    description: "Orders and spend per parts supplier.",
    group: "Inventory",
    icon: "Truck",
    locked: true,
  },
  {
    id: "supplier-aging",
    name: "Supplier aging",
    path: "/reports/ap-movement",
    description: "Overdue payables to each supplier by age bucket.",
    group: "Inventory",
    icon: "TruckIcon",
  },

  // ── People ────────────────────────────────────────────────
  {
    id: "customer",
    name: "Customer",
    path: null,
    description: "Customer visit frequency, spend, and retention.",
    group: "People",
    icon: "UserCircle",
    locked: true,
  },
  {
    id: "activity-records",
    name: "Activity records",
    path: "/reports/activity-log",
    description: "Audit trail of all user actions in the shop.",
    group: "People",
    icon: "ScrollText",
  },
  {
    id: "tech-hours",
    name: "Technician summary by worked hours",
    path: "/reports/tech-time",
    description: "Hours clocked and efficiency per technician.",
    group: "People",
    icon: "Clock4",
  },
  {
    id: "tech-services",
    name: "Technician summary by all services",
    path: "/reports/tech-time",
    description: "Jobs completed and revenue per technician.",
    group: "People",
    icon: "Wrench",
  },
  {
    id: "attendance-log",
    name: "Attendance log",
    path: "/reports/attendance-log",
    description: "Employee clock-in/out records by date.",
    group: "People",
    icon: "CalendarDays",
  },
  {
    id: "activity-log",
    name: "Activity Log",
    path: "/reports/activity-log",
    description: "Full shop activity feed with filters.",
    group: "People",
    icon: "ListChecks",
  },

  // ── Service Quality ───────────────────────────────────────
  {
    id: "dvi-performance",
    name: "DVI Performance",
    path: "/reports/dvi-performance",
    description: "Digital inspection completion and upsell rates.",
    group: "Service Quality",
    icon: "ClipboardCheck",
    featured: true,
  },
  {
    id: "dvi-performance-stores",
    name: "DVI Performance by Stores",
    path: null,
    description: "DVI metrics compared across multiple locations.",
    group: "Service Quality",
    icon: "Store",
    locked: true,
  },
  {
    id: "google-reviews",
    name: "Google reviews",
    path: "/reports/google-reviews",
    description: "Customer review scores and sentiment trends.",
    group: "Service Quality",
    icon: "Star",
  },
];

/** All reports grouped by their group label */
export function getReportsByGroup(): Map<ReportGroup, ReportEntry[]> {
  const map = new Map<ReportGroup, ReportEntry[]>();
  for (const meta of REPORT_GROUP_META) {
    map.set(meta.group, []);
  }
  for (const entry of REPORTS_CATALOG) {
    map.get(entry.group)?.push(entry);
  }
  return map;
}

/** Find the group a given path belongs to */
export function getGroupForPath(path: string): ReportGroup | null {
  const entry = REPORTS_CATALOG.find((r) => r.path === path && !r.locked);
  return entry?.group ?? null;
}

/** All unlocked reports in a given group, excluding the one at the active path */
export function getMoreInGroup(group: ReportGroup, activePath: string): ReportEntry[] {
  return REPORTS_CATALOG.filter(
    (r) => r.group === group && r.path !== null && !r.locked && r.path !== activePath,
  );
}

/** Resolve a path back to its ReportEntry (first match) */
export function getReportByPath(path: string): ReportEntry | undefined {
  return REPORTS_CATALOG.find((r) => r.path === path);
}
