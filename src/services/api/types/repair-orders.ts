export interface RepairOrderRow {
  _id: string;
  orderNumber: string;
  customerId?: string;
  customerName?: string;
  vehicleId?: string;
  vehicleDescription?: string;
  status: string;
  workflowId?: string;
  techId?: string;
  techName?: string;
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
  invoiceDate?: string;
  tags?: string[];
  estimateId?: string;
}
