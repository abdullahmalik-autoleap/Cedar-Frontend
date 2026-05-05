import type { WorkboardOrderCard } from "../types";
import { formatCustomerName } from "@/shared/lib/format-name";
import { formatVehicleSummary } from "@/shared/lib/format-vehicle";
import { derivePaymentState, type PaymentState } from "@/shared/lib/payment-state";

export interface WorkboardCardViewModel {
  orderId: string;
  code: string;
  title: string;
  customerName: string;
  vehicleSummary: string;
  paymentState: PaymentState;
  serviceProgress: number;
  techFlagCount: number;
  officeFlagCount: number;
}

export function toWorkboardCardViewModel(card: WorkboardOrderCard): WorkboardCardViewModel {
  const totalServices = card.totalServices || 0;
  const completedServices = card.completedServices || 0;
  const serviceProgress = totalServices > 0 ? completedServices / totalServices : 0;

  return {
    orderId: card.orderId,
    code: card.code,
    title: card.title,
    customerName: formatCustomerName(card.customer),
    vehicleSummary: formatVehicleSummary({
      name: card.vehicle?.name,
    }),
    paymentState: derivePaymentState(card.isPaidFull, card.isPaidPartial),
    serviceProgress,
    techFlagCount: card.techRequestServices,
    officeFlagCount: card.officeRequestServices,
  };
}
