/**
 * URL `?tab=` values for the Inventory screen.
 */
export type InventoryTabId =
  | "partsStock"
  | "tireStock"
  | "stockTransfers"
  | "locations"
  | "returns"
  | "cores"
  | "tireStorage";

export interface InventoryTabDef {
  id: InventoryTabId;
  labelKey: string;
}

/** Client-side stock health filter for the Stock tab. */
export type StockHealthFilter = "" | "inStock" | "lowStock" | "outOfStock";

/** Transfer order status values returned by the API. */
export type TransferStatus = "draft" | "approved" | "cancelled" | "delivered";

/** Tire storage status values returned by the API. */
export type TireStorageStatus = "store" | "scheduledForReturn" | "returned";

/** Return item status values. */
export type ItemReturnStatus = "shipped" | "delivered" | "";

/**
 * Forward-transition targets in the Return Status dropdown (matches production).
 */
export type ReturnStatusTransition = "shipped" | "delivered" | "refunded";

/** Form values collected before calling the refunded PUT body. */
export interface ReturnRefundFormValues {
  refundedAmount: number;
  creditNo: string;
  /** ISO date string YYYY-MM-DD for the API */
  refundedDate: string;
  notes: string;
}

export type UpdateReturnStatusBodySimple = { returnStatus: "shipped" | "delivered" };

export interface UpdateReturnStatusRefundBody {
  returnStatus: "refunded";
  itemId: string;
  itemName: string;
  supplierName: string;
  itemNumber: string;
  supplierInvNum: string;
  qtyReturned: number;
  totalReturnValue: number;
  refundedAmount: number;
  creditNo: string;
  refundedDate: string;
  notes: string;
}

export type UpdateReturnStatusBody =
  | UpdateReturnStatusBodySimple
  | UpdateReturnStatusRefundBody;

/** Core retrieval / return status values. */
export type CoreStatus = "toBeRetrieved" | "retrieved" | "returned" | "";

// ── API record shapes ──────────────────────────────────────────

export interface InventoryStockRecord {
  _id: string;
  title: string;
  code: string;
  type: string;
  category: string;
  brand?: string;
  model?: string;
  tireSize?: string;
  location: string;
  locationInfo?: { locationId: string; name: string };
  otherLocations?: number;
  countInHand: number;
  countAvailable: number;
  countOnEstimate: number;
  countOrdered: number;
  countTransit: number;
  minimumQty?: number;
  maximumQty?: number;
  averageCost: number;
  latestPoCost: number;
  price: number;
  restockLevel: number;
  status: boolean;
  costType: string;
}

export interface TransferOrderWarehouse {
  _id: string;
  name: string;
}

export interface TransferOrderRecord {
  _id: string;
  code: string;
  type: string;
  itemName: string;
  itemNumber: string;
  qty: number;
  avgCost: number;
  totalCost: number | null;
  senderWarehouse: TransferOrderWarehouse;
  receiverWarehouse: TransferOrderWarehouse;
  status: TransferStatus;
  dateRequested: string;
  dateApproved: string;
  dateCancelled: string;
}

export interface InventoryLocationRecord {
  _id?: string;
  warehouse: string;
  aisle?: string;
  bin?: string;
  qtyOnHand: number;
  cost: number;
  isWarehouseHeader: boolean;
  isBinHeader: boolean;
}

export interface CreateLocationBody {
  warehouse: string;
  aisle?: string;
  bin?: string;
}

export interface InventoryReturnRecord {
  _id: string;
  title: string;
  code: string;
  type: string;
  /** "inventory" | "ro" */
  orderType: string;
  /** Repair Order # (display) — RO returns */
  orderCode?: string;
  /** Repair Order id — navigation */
  orderId?: string;
  poNumber?: string;
  supplier: { supplierId?: string; name: string };
  supplierInvoiceNo: string;
  /** Boolean from API — true = taxable */
  isTaxable: boolean;
  /** Tax rate object from API */
  taxRate?: { value: number; cap: number; type: string; name?: string };
  /** Return cost per unit */
  cost: number;
  qtyOrdered?: number;
  itemReturnQty: number;
  itemReturnStatus: string;
  /** Used as both "marked for return date" and "return creation date" */
  itemReturnDate: string;
  /** Actual document creation timestamp */
  createdAt?: string;
  /** Shipped date */
  shippedDate?: string;
  /** Delivered date */
  deliveredDate?: string;
  /** Refund info — present when status is refunded */
  returnRefundInfo?: {
    refundedAmount: number;
    refundedDate: string;
    creditNo?: string;
  };
  createdByName?: string;
  coreReturnStatus: string;
}

export interface InventoryCoreRecord {
  _id: string;
  title: string;
  code: string;
  type: string;
  coreCost: number;
  totalCoreCost: number;
  coreRetrievalStatus: string;
  coreReturnStatus: string;
  markedCoreOn: string;
  count: number;
  supplier: { supplierId?: string; name: string };
  poNumber?: string;
}

export interface TireInfo {
  _id: string;
  tireLabel: string;
  rimType: string;
  treadDepth: string;
}

export interface TireStorageRecord {
  _id: string;
  title: string;
  tireStorageStatus: string;
  dateOfStorage: string;
  size: string;
  model: string;
  brand: string;
  count: number;
  customer: {
    customerId: string;
    displayName: string;
  };
  vehicle: {
    vehicleId: string;
    name: string;
    VIN: string;
    licensePlateNo: string;
  };
  tiresInfo: TireInfo[];
  locations: Array<{ locationId: string; name?: string }>;
}

// ── List response wrappers ─────────────────────────────────────

export interface ListMetaData {
  totalRecords: number;
  page: number | null;
  limit: number;
}

export interface PaginatedListResponse<TRecord> {
  records: TRecord[];
  metaData: ListMetaData;
}
