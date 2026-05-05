/**
 * URL `?tab=` values for the Accounts Payable screen.
 */
export type APTabId = "purchaseOrders" | "suppliers" | "reporting";

/** Purchase order list scope: all sources, manual only, or online integrations only. */
export type OrderSource = "all" | "manual" | "online";

export interface APTabDef {
  id: APTabId;
  labelKey: string;
}

// ---------------------------------------------------------------------------
// Inlined API types — feature module is self-contained.
// ---------------------------------------------------------------------------

export interface SupplierSummaryRecord {
  supplierName: string;
  supplierSource?: string;
  supplierStatus?: boolean;
  itemValue: number;
  itemReturn: number;
  itemCore: number;
  itemTax: number;
  netValue: number;
}

export interface SupplierAgingRecord {
  supplier: string;
  type: string;
  total: number;
  notDue: number;
  firstMonth: number;
  secondMonth: number;
  MoreThanTwoMonths: number;
  unpaidPos: number;
  paidPos: number;
}

export interface CatalogSupplierRow {
  _id: string;
  supplierName?: string;
  name?: string;
  type?: string;
  source?: string;
  lastOrderAt?: string | null;
  amountPayable?: number;
  amountOverDue?: number;
}

export interface PurchaseOrderPayment {
  _id: string;
  code?: string;
  paymentMethod?: { name?: string };
  paymentType?: string;
  amount?: number;
  paymentDate?: string;
}

export interface PurchaseOrderItem {
  _id?: string;
  itemId?: string;
  type?: string;
  code?: string;
  title?: string;
  titleFR?: string;
  description?: string;
  quantity?: number;
  cost?: number;
  subTotal?: number;
  location?: { name?: string };
}

export interface PurchaseOrderActivityLogEntry {
  _id: string;
  title?: string;
  entityAction?: string;
  text?: string;
  actionBy?: string;
  createdAt?: string | null;
}

export interface PurchaseOrderRow {
  _id: string;
  code?: string;
  dateOrdered?: string | null;
  dueDate?: string | null;
  billNumber?: string;
  supplier?: string;
  totalAmount?: number | string;
  pOStatus?: string;
  deliveryDate?: string;
  source?: string;
  isOnlinePO?: boolean;
  partsTechEstimateId?: string;
}

export interface OnlinePurchaseOrderRow extends PurchaseOrderRow {
  isOnlinePO?: boolean;
  source?: string;
  partsTechEstimateId?: string;
}

export interface PurchaseOrderDetail {
  _id: string;
  code?: string;
  pOStatus?: string;
  dateOrdered?: string;
  dueDate?: string;
  deliveryDate?: string;
  isOnlinePO?: boolean;
  source?: string;
  supplier?: { name: string };
  items: PurchaseOrderItem[];
  total?: {
    grand: number;
    afterTax: number;
    unpaid: number;
    paid: number;
  };
}

export interface GetPurchaseOrdersParams {
  limit: number;
  skip: number;
  sort: string;
  order: number;
  search: string;
  activeStatus: string;
  status: string;
  itemType: string;
  payableStatus: string;
  bulkPaymentList: string;
}

export interface PartsTechQuoteEntry {
  _id?: string;
  partsTechPoNumber?: string;
  isOrderCancelled?: boolean;
  isOrderDelivered?: boolean;
  isPartialDelivered?: boolean;
  isOrderPlaced?: boolean;
  partsTechOrderPlacedAt?: string;
  deliveryDate?: string;
  partsTechQoute?: {
    orders?: Array<{
      totalPrice?: number | string;
      supplier?: { name?: string } | null;
      parts?: Array<Record<string, unknown>>;
    }>;
  };
}

export interface EstimateOrderListRecord {
  _id: string;
  code?: string;
  services?: Array<{
    items?: Array<{
      poNumber?: string;
      cost?: number | string;
      quantity?: number | string;
      orderingStatus?: string;
      title?: string;
      type?: string;
      supplier?: { name?: string } | null;
    }>;
  }>;
  oldPartsTechQoutes?: PartsTechQuoteEntry[];
  isOrderCancelled?: boolean;
  isOrderDelivered?: boolean;
  createdAt?: string;
}
