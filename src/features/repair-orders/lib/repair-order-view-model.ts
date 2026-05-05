import type { RepairOrderRow } from "./mock-types";
import { formatCustomerName } from "@/shared/lib/format-name";
import { formatVehicleSummary } from "@/shared/lib/format-vehicle";
import { derivePaymentState, type PaymentState } from "@/shared/lib/payment-state";

export interface RepairOrderViewModel {
  id: string;
  code: string;
  customerName: string;
  vehicleSummary: string;
  workflowStatus: string;
  priorityColor: string;
  paymentState: PaymentState;
  ageInDays: number;
  totalAmount: number;
}

export function toRepairOrderViewModel(row: RepairOrderRow, now: Date = new Date()): RepairOrderViewModel {
  const createdAt = row.createdAt ? new Date(row.createdAt) : null;
  const ageInDays =
    createdAt && Number.isFinite(createdAt.getTime())
      ? Math.max(0, Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  return {
    id: row._id,
    code: row.code ?? "",
    customerName: formatCustomerName({ fullName: row.estimateBy }),
    vehicleSummary: formatVehicleSummary({
      name: row.vehicle?.name,
    }),
    workflowStatus: row.workFlowStatus?.name ?? "",
    priorityColor: row.priority?.color ?? "",
    paymentState: derivePaymentState(row.isPaidFull, row.isPaidPartial),
    ageInDays,
    totalAmount: row.totalAmount ?? 0,
  };
}
