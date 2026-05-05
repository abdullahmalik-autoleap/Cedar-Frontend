export interface ReportsDateRangeBody {
  startDate: string;
  endDate: string;
  locationId?: string;
}

export interface BusinessSummaryResponse {
  salesWithOutTax: number;
  salesWithTax: number;
  totalOrders: number;
  averageRepairOrder: number;
  carCount: number;
  laborRevenue: number;
  partsRevenue: number;
  grossProfit: number;
  grossProfitMargin: number;
  period?: string;
  comparisonPeriod?: BusinessSummaryResponse;
}

export interface BusinessSummaryLineBucket {
  label: string;
  salesWithOutTax: number;
  orderCount: number;
  averageRepairOrder: number;
}

export interface BusinessSummaryProfitLine {
  category: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
}

export interface SalesTrendReportBody extends ReportsDateRangeBody {
  groupBy?: string;
}

export interface ReportSalesTrendChart {
  labels: string[];
  datasets: Array<{ label: string; data: number[] }>;
}

export interface ReportSalesTrendKpiRow {
  label: string;
  value: number;
  change?: number;
  changePercent?: number;
}

export interface DviAggregateResponse {
  totalInspections: number;
  totalItems: number;
  approvalRate: number;
  declineRate: number;
  redItems: number;
  yellowItems: number;
  greenItems: number;
}

export interface DviPerformanceSummary {
  totalInspections: number;
  approvalRate: number;
  declineRate: number;
  avgItemsPerInspection: number;
  revenueFromApproved: number;
  declinedRevenue: number;
}

export interface DviPerformanceMechanic {
  _id: string;
  name: string;
  inspectionCount: number;
  approvalRate: number;
  declineRate: number;
  avgItemsPerInspection: number;
  revenue: number;
}

export interface DviPerformanceItemRow {
  _id: string;
  itemName: string;
  category: string;
  count: number;
  approvedCount: number;
  declinedCount: number;
  approvalRate: number;
  revenue: number;
}

export interface DviPerformanceOutlier {
  _id: string;
  mechanicName: string;
  metric: string;
  value: number;
  deviation: number;
}

export interface DviPerformanceDataQuality {
  totalOrders: number;
  ordersWithInspection: number;
  coverageRate: number;
  missingInspections: number;
}

export interface DviPerformanceCategory {
  category: string;
  count: number;
  approvalRate: number;
}

export type DviSortField = "name" | "count" | "approvalRate" | "revenue";
export type DviSortOrder = "asc" | "desc";

export interface DviPerformanceReportResponse {
  summary: DviPerformanceSummary;
  mechanics: DviPerformanceMechanic[];
  items: DviPerformanceItemRow[];
  outliers: DviPerformanceOutlier[];
  dataQuality: DviPerformanceDataQuality;
  categories: DviPerformanceCategory[];
}

export interface DeferredServiceRow {
  _id: string;
  serviceName: string;
  customerName: string;
  vehicleDescription: string;
  declinedDate: string;
  amount: number;
  orderId: string;
  recaptured?: boolean;
}

export interface DeferredServicesKpis {
  totalDeclined: number;
  totalDeclinedAmount: number;
  recapturedCount: number;
  recapturedAmount: number;
  recaptureRate: number;
}

export interface ServiceCloseRatioRow {
  serviceName: string;
  presented: number;
  approved: number;
  declined: number;
  closeRate: number;
}

export interface OrdersReportRecord {
  _id: string;
  orderNumber: string;
  customerName: string;
  vehicleDescription: string;
  totalAmount: number;
  status: string;
  date: string;
  services: OrdersReportServiceRecord[];
}

export interface OrdersReportServiceRecord {
  _id: string;
  name: string;
  amount: number;
  type: string;
}

export interface OrdersReportBody extends ReportsDateRangeBody {
  status?: string;
  techId?: string;
}

export interface ActivityLogRecord {
  _id: string;
  module: string;
  action: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: string;
  entityId?: string;
  entityType?: string;
  metadata?: Record<string, unknown>;
}

export interface ActivityLogParams extends ReportsDateRangeBody {
  module?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

export interface AttendanceLogParams extends ReportsDateRangeBody {
  techId?: string;
}

export interface AttendanceDetailRecord {
  _id: string;
  techId: string;
  techName: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  totalHours: number;
  breakHours?: number;
  status: string;
  ordersWorked?: AttendanceDetailTechOrderServices[];
}

export interface AttendanceDetailTechOrderServices {
  orderId: string;
  orderNumber: string;
  services: string[];
  hoursWorked: number;
}

export interface AttendanceDetailListParams extends ReportsDateRangeBody {
  techId: string;
  page?: number;
  limit?: number;
}

export interface AttendanceDetailStatsParams extends ReportsDateRangeBody {
  techId: string;
}

export interface TaxReportBody extends ReportsDateRangeBody {
  taxType?: string;
}

export interface PaymentReportBody extends ReportsDateRangeBody {
  paymentMethod?: string;
}

export interface PaymentListRecord {
  _id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  amount: number;
  method: string;
  date: string;
  status: string;
}

export interface InvoiceOutstandingBody extends ReportsDateRangeBody {
  agingBucket?: string;
}

export interface AccountsReceivableBody extends ReportsDateRangeBody {
  customerId?: string;
}

export interface ArMovementBody extends ReportsDateRangeBody {
  customerId?: string;
}

export interface ArMovementResponse {
  openingBalance: number;
  closingBalance: number;
  totalInvoiced: number;
  totalPaid: number;
  records: ArMovementRecord[];
}

interface ArMovementRecord {
  _id: string;
  date: string;
  description: string;
  amount: number;
  balance: number;
  type: string;
}

export interface ApMovementBody extends ReportsDateRangeBody {
  supplierId?: string;
}

export interface ApMovementListResponse {
  records: ApMovementRecord[];
  stats: ApMovementStatsResponse;
  total: number;
}

export interface ApMovementRecord {
  _id: string;
  date: string;
  supplier: string;
  description: string;
  amount: number;
  balance: number;
  type: string;
  poNumber?: string;
}

export interface ApMovementStatsResponse {
  totalPurchases: number;
  totalPayments: number;
  openingBalance: number;
  closingBalance: number;
}

export interface CommissionSummaryParams extends ReportsDateRangeBody {
  techId?: string;
}

export interface GoogleReviewBody extends ReportsDateRangeBody {
  rating?: number;
}

export interface WarrantiesBody extends ReportsDateRangeBody {
  warrantyType?: string;
}

export interface TechTimeLogBody extends ReportsDateRangeBody {
  techId?: string;
}

export interface ServicesInvoicedBody extends ReportsDateRangeBody {
  serviceType?: string;
}

export interface RoyaltyFeeBody extends ReportsDateRangeBody {
  feeType?: string;
}

export interface DailyPaymentStatsResponse {
  totalPayments: number;
  totalAmount: number;
  averagePayment: number;
  methodBreakdown: Array<{ method: string; count: number; amount: number }>;
}

export interface OrdersAggregateResponse {
  totalOrders: number;
  completedOrders: number;
  averageValue: number;
  totalRevenue: number;
}
