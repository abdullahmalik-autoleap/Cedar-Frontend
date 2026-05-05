export interface WorkboardCountItem {
  _id: string;
  count: number;
  label?: string;
}

export interface WorkboardOrderCard {
  _id: string;
  orderNumber: string;
  customerName: string;
  vehicleDescription: string;
  status: string;
  techId?: string;
  techName?: string;
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
  tags?: string[];
}

export interface WorkflowColumn {
  _id: string;
  name: string;
  order: number;
  color?: string;
  isDefault?: boolean;
}

export interface WorkboardWorkflowWithOrders {
  workflow: WorkflowColumn;
  orders: WorkboardOrderCard[];
  count: number;
}

export interface WorkboardEnhancedTag {
  _id: string;
  name: string;
  color: string;
  icon?: string;
}

export interface WorkboardTech {
  _id: string;
  name: string;
  avatar?: string;
  isActive?: boolean;
}
