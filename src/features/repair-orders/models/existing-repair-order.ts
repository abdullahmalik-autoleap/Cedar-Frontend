import type { Customer, CustomerVehicleDetail } from "../lib/mock-types";

import type { RepairOrderConcernDraft } from "../lib/repair-order-concern-draft";

export interface ExistingRepairOrder {
  estimateId: string;
  code?: string;
  title?: string;
  workflowName?: string;
  customer: Customer;
  vehicle: CustomerVehicleDetail;
  concernDrafts: RepairOrderConcernDraft[];
}
