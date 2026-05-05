export interface EstimateInitResponse {
  _id: string;
  estimateNumber: string;
  status: string;
  priorities: EstimatePriorityOption[];
  defaultPriority?: string;
  settings?: Record<string, unknown>;
}

export interface EstimatePriorityOption {
  _id: string;
  name: string;
  value: string;
  color?: string;
}

export interface EstimateOrderListRecord {
  _id: string;
  estimateNumber: string;
  orderId: string;
  status: string;
  totalAmount: number;
  services: RepairOrderEstimateService[];
  createdAt?: string;
}

export interface RepairOrderEstimateService {
  _id: string;
  serviceName: string;
  status: string;
  amount: number;
  items: RepairOrderEstimateServiceItem[];
}

export interface RepairOrderEstimateServiceItem {
  _id: string;
  name: string;
  type: string;
  quantity: number;
  price: number;
  cost?: number;
  partNumber?: string;
}

export interface RepairOrderFinancialSnapshot {
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  paidAmount: number;
  balance: number;
  laborRevenue: number;
  partsRevenue: number;
  partsCost: number;
  laborCost: number;
  grossProfit: number;
  grossMargin: number;
  authorizations?: RepairOrderAuthorization[];
}

export interface RepairOrderAuthorization {
  _id: string;
  amount: number;
  date: string;
  method: string;
  status: string;
}

export interface RepairOrderPaymentRecord {
  _id: string;
  amount: number;
  method: string;
  date: string;
  reference?: string;
  status: string;
}

export interface OnlinePurchaseOrderRow {
  _id: string;
  poNumber: string;
  supplier: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: PurchaseOrderLineItem[];
}

export interface PurchaseOrderDetail extends OnlinePurchaseOrderRow {
  notes?: string;
  receivedAt?: string;
  receivedBy?: string;
}

export interface PurchaseOrderLineItem {
  _id: string;
  partNumber: string;
  name: string;
  quantity: number;
  cost: number;
  received?: number;
}

export interface PartsTechQuoteEntry {
  _id: string;
  partNumber: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  serviceId?: string;
}

export interface DeferredServiceRecord {
  _id: string;
  serviceName: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  vehicleId: string;
  vehicleDescription: string;
  amount: number;
  declinedDate: string;
  notes?: string;
}
