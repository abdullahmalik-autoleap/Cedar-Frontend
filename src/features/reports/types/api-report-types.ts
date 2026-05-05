/**
 * Local type stubs for the reports feature.
 * These replace the deleted @/services/api/types/reports and @/services/api/types/dashboard imports.
 * Kept intentionally permissive — add fields as the UI requires them.
 */

// ── Request body types ────────────────────────────────

export interface ReportsDateRangeBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
}

export interface OrdersReportBody {
  startDate: string;
  endDate: string;
  skip: number;
  limit: number;
  sortField: string;
  sortOrder: number;
  shopIds: string[];
  dateType?: string;
}

export interface PaymentReportBody {
  startDate: string;
  endDate: string;
  skip: number;
  limit: number;
  sortField: string;
  sortOrder: number;
  shopIds: string[];
  dateType?: string;
}

export interface TaxReportBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  dateType?: string;
  [key: string]: unknown;
}

export interface WarrantiesBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface TechTimeLogBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface ServicesInvoicedBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface RoyaltyFeeBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface InvoiceOutstandingBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface GoogleReviewBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface AccountsReceivableBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  [key: string]: unknown;
}

export interface ArMovementBody {
  getDataByQuery?: string;
  skip: number;
  isFirstPage?: boolean;
  page?: number;
  limit: number;
  sort: string;
  order: number;
  search: string;
  startDate: string;
  endDate: string;
  shopIds: string[];
  finalizeType?: string[];
  thirdPartyAccount?: string[];
}

export interface ApMovementBody {
  startDate: string;
  endDate: string;
  skip: number;
  limit: number;
  sort: string;
  order: number;
  search: string;
  shopIds: string[];
}

export interface CommissionSummaryParams {
  startDate: string;
  endDate: string;
  shopIds: string;
  [key: string]: unknown;
}

export interface SalesTrendReportBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  dateType?: string;
  [key: string]: unknown;
}

export interface ActivityLogParams {
  page: number;
  limit: number;
  sortKey: string;
  sortOrder: 1 | -1;
  startDate: string;
  endDate: string;
}

export interface AttendanceLogParams {
  startDate: string;
  endDate: string;
  shopIds: string;
  totalHours: number;
}

export interface AttendanceDetailStatsParams {
  techId: string;
  [key: string]: unknown;
}

export interface AttendanceDetailListParams {
  [key: string]: unknown;
}

// ── Response / record types ───────────────────────────

export interface ActivityLogRecord {
  _id?: string;
  createdAt?: string;
  eventDateTime?: string;
  actionBy?: string;
  title?: string;
  text?: string;
  moduleName?: string;
  heading?: string;
  IP?: string;
  appLogCode?: string;
  [key: string]: unknown;
}

export interface AttendanceDetailRecord {
  _id?: string;
  start?: string;
  end?: string;
  duration?: number;
  splitField?: string;
  workType?: string;
  isDeleted?: boolean;
  orderId?: string;
  serviceId?: string;
  orderNumber?: string;
  serviceName?: string;
  history?: Array<{
    changedAt?: string;
    changedBy?: string;
    previousStart?: string;
    previousEnd?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface AttendanceDetailTechOrderServices {
  _id?: string;
  orderNumber?: string;
  services?: Array<{
    _id?: string;
    name?: string;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface ApMovementRecord {
  [key: string]: unknown;
}

export interface ApMovementListResponse {
  records?: ApMovementRecord[];
  totalCount?: number;
  [key: string]: unknown;
}

export interface ReportSalesTrendChart {
  [key: string]: unknown;
}

export interface ReportSalesTrendKpiRow {
  [key: string]: unknown;
}

export interface BusinessSummaryLineBucket {
  [key: string]: unknown;
}

export interface BusinessSummaryProfitLine {
  [key: string]: unknown;
}

export interface DeferredServiceRow {
  orderNumber?: string;
  customerName?: string;
  vehicleLabel?: string;
  advisorName?: string;
  serviceName?: string;
  status?: string;
  amount?: number;
  [key: string]: unknown;
}

export interface ServiceCloseRatioRow {
  name?: string;
  total?: number;
  closed?: number;
  ratio?: number;
  [key: string]: unknown;
}

// ── DVI Performance types ─────────────────────────────

export interface DviPerformanceSummary {
  totalInspections?: number;
  totalVehicles?: number;
  overallRecommendationRate?: number;
  overallCompletionRate?: number;
  inspectionCoverage?: number;
  [key: string]: unknown;
}

export interface DviPerformanceMechanic {
  mechanicId: string;
  mechanicName: string;
  totalInspections: number;
  recommendationRate: number;
  completionRate?: number;
  [key: string]: unknown;
}

export interface DviPerformanceCategory {
  categoryId: string;
  categoryName: string;
  [key: string]: unknown;
}

export interface DviPerformanceItemRow {
  itemId: string;
  itemName: string;
  categoryId: string;
  categoryName: string;
  scores: Record<string, number | null>;
  recommendationRate: number;
  isRequired?: boolean;
  isMediaRequired?: boolean;
  [key: string]: unknown;
}

export type DviSortField = string;
export type DviSortOrder = "asc" | "desc";

export interface DviPerformanceOutlier {
  itemId: string;
  itemName: string;
  categoryName: string;
  kind: string;
  recommendationRate: number;
  completionRate?: number;
  [key: string]: unknown;
}

export interface DviPerformanceDataQuality {
  unassignedCount: number;
  lowSampleItemIds: string[];
  hasGaps: boolean;
  [key: string]: unknown;
}

export interface DviPerformanceReportBody {
  startDate: string;
  endDate: string;
  shopIds: string[];
  dateType: string;
  sort: DviSortField;
  order: DviSortOrder;
  pageSize: number;
  page?: number;
  search?: string;
  mechanicIds?: string[];
  includeUnassigned?: boolean;
  requiredOnly?: boolean;
  mediaRequiredOnly?: boolean;
  recommendationRateMin?: number;
  recommendationRateMax?: number;
}

// ── Dashboard types ───────────────────────────────────

export interface ProfitabilityMarginBlock {
  totalProfit?: number;
  totalNetRevenue?: number;
  totalCost?: number;
  marginPercent?: number;
  [key: string]: unknown;
}

export interface ProfitabilityStatsParams {
  startDate: string;
  endDate: string;
  shopIds: string;
  dateType?: string;
  page?: number;
  limit?: number;
  profitabilityUseWorkedHours?: boolean;
}

export interface ProfitabilityStatsResponse {
  queryMargin?: {
    totalProfit?: number;
    totalNetRevenue?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface DashboardDateRangeBody {
  activeView: string;
  startDate: string;
  endDate: string;
  shopIds: string[];
}

export interface OrdersReportRecord {
  _id?: string;
  code?: string;
  orderStatus?: string;
  finalizeDate?: string;
  invoiceDate?: string;
  serviceWriter?: string;
  shopName?: string;
  total?: {
    salesWithOutTax?: number;
    grandTotal?: number;
    grand?: number;
    [key: string]: unknown;
  };
  services?: OrdersReportServiceRecord[];
  [key: string]: unknown;
}

export interface OrdersReportServiceRecord {
  _id?: string;
  serviceId?: string;
  title?: string;
  serviceStatus?: string;
  serviceStatusUpdatedAt?: string;
  serviceWriter?: string;
  category?: string;
  itemType?: string;
  serviceTotal?: number | { total?: number; grandTotal?: number; [key: string]: unknown };
  [key: string]: unknown;
}

export interface DeferredServicesKpis {
  moneyLeftOnTable: number;
  declinedAmount: number;
  deferredAmount: number;
  declinedAndDeferredCount: number;
  serviceCloseRate: number;
  roCloseRate: number;
  serviceSampleSize: number;
  roSampleSize: number;
}

export interface BusinessSummaryResponse {
  summary?: {
    salesWithOutTax?: number;
    salesWithTax?: number;
    revenueCloseRetio?: number;
    hoursCloseRatio?: number;
    missedRevenue?: number;
    [key: string]: unknown;
  };
  roAnalysis?: {
    finalizeROs?: number;
    avgROSales?: number;
    avgROProfit?: number;
    [key: string]: unknown;
  };
  paymentAndFinalizations?: {
    startingBalance?: number;
    endingBalance?: number;
    [key: string]: unknown;
  };
  profitabilitySummary?: {
    labor?: { profitPercentage?: number; sales?: number; [key: string]: unknown };
    tire?: { sales?: number; [key: string]: unknown };
    [key: string]: unknown;
  };
  labourProductivity?: {
    effectiveLaborRate?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface OrdersAggregateResponse {
  totalSales?: number;
  totalOrders?: number;
  [key: string]: unknown;
}

export interface DailyPaymentStatsResponse {
  totalAmount?: number;
  [key: string]: unknown;
}

export interface PaymentListRecord {
  _id?: string;
  code?: string;
  paymentMethod?: string;
  paymentDate?: string;
  amount?: number;
  customer?: { displayName?: string; fullName?: string; [key: string]: unknown };
  [key: string]: unknown;
}

export interface ArMovementResponse {
  data?: {
    sendToAr?: number;
    paidAgaintsAr?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface RepairOrderRow {
  serviceWriter?: { name?: string; [key: string]: unknown };
  totalAmount?: number;
  [key: string]: unknown;
}

export interface ApMovementStatsResponse {
  [key: string]: unknown;
}

// ── Workboard types ───────────────────────────────────

export interface WorkflowColumn {
  _id?: string;
  name?: string;
  order?: number;
  isInactive?: boolean;
  isReceivables?: boolean;
  agingDays?: number;
  [key: string]: unknown;
}

export interface WorkboardWorkflowWithOrders {
  _id?: string;
  columns?: WorkflowColumn[];
  orders?: WorkboardOrderCard[];
  [key: string]: unknown;
}

export interface WorkboardOrderCard {
  _id?: string;
  columnId?: string;
  totalAmount?: number;
  totalBillableHours?: number;
  techFlag?: boolean;
  officeFlag?: boolean;
  createdAt?: string;
  updatedAt?: string;
  services?: Array<{
    status?: string;
    amount?: number;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface WorkboardCountItem {
  _id?: string;
  count?: number;
  [key: string]: unknown;
}

// ── DVI Aggregate types ───────────────────────────────

export interface DviAggregateResponse {
  chart?: {
    totalRos?: number;
    roWithInspectionCount?: number;
    roWithoutInspectionCount?: number;
    [key: string]: unknown;
  };
  techWithInspection?: Array<{
    _id?: string;
    techName?: string;
    totalInspections?: number;
    findings?: number;
    [key: string]: unknown;
  }>;
  [key: string]: unknown;
}

export interface DviPerformanceReportResponse {
  summary?: DviPerformanceSummary;
  mechanics?: DviPerformanceMechanic[];
  categories?: DviPerformanceCategory[];
  itemRows?: DviPerformanceItemRow[];
  outliers?: DviPerformanceOutlier[];
  dataQuality?: DviPerformanceDataQuality;
  [key: string]: unknown;
}
