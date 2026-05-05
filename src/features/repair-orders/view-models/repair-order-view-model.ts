import type { RepairOrderRow, WorkboardOrderCard } from "../lib/mock-types";
import { formatCustomerName } from "@/shared/lib/format-name";
import { derivePaymentState, type PaymentState } from "@/shared/lib/payment-state";
import { formatVehicleSummary } from "@/shared/lib/format-vehicle";

export interface RepairOrderViewModel {
  id: string;
  displayCode: string;
  title: string;
  customerName: string;
  vehicleLabel: string;
  workflowLabel: string;
  paymentState: PaymentState;
  authorizationState: string;
  serviceWriterName: string;
  createdAt: string | null;
  sourceContext: "list" | "workboard";
}

function deriveListCustomerName(row: RepairOrderRow): string {
  const estimateBy = row.estimateBy?.trim();
  if (estimateBy) return estimateBy;
  const title = row.title?.trim();
  if (title) return title;
  return "—";
}

export const toRepairOrderViewModel = (
  row: RepairOrderRow
): RepairOrderViewModel => {
  return {
    id: row._id,
    displayCode: row.code ?? "",
    title: row.title ?? "",
    customerName: deriveListCustomerName(row),
    vehicleLabel: formatVehicleSummary(row.vehicle),
    workflowLabel: row.workFlowStatus?.name ?? "",
    paymentState: derivePaymentState(row.isPaidFull, row.isPaidPartial),
    authorizationState: row.authorizationStatus ?? "",
    serviceWriterName: row.serviceWriter?.name ?? "",
    createdAt: row.createdAt ?? null,
    sourceContext: "list",
  };
};

export const toRepairOrderViewModelFromWorkboard = (
  card: WorkboardOrderCard
): RepairOrderViewModel => {
  return {
    id: card.orderId,
    displayCode: card.code,
    title: card.title,
    customerName: formatCustomerName(card.customer),
    vehicleLabel: formatVehicleSummary(card.vehicle),
    workflowLabel: card.workFlowStatus?.name ?? "",
    paymentState: derivePaymentState(card.isPaidFull, card.isPaidPartial),
    authorizationState: card.authorizationStatus,
    serviceWriterName: card.serviceWriter?.name ?? "",
    createdAt: card.workFlowDate ?? null,
    sourceContext: "workboard",
  };
};
