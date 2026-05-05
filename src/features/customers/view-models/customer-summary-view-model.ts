import type { CustomerDetail } from "../types";

interface CustomerSummaryInput {
  customer: CustomerDetail;
  vehicleCount: number | null;
  deferredServiceCount: number;
}

export interface CustomerSummaryViewModel {
  id: string;
  displayName: string;
  subtitle: string | null;
  vehicleCount: number | null;
  deferredServiceCount: number;
  totalSales: number | null;
  balance: number | null;
  repairOrderCount: number | null;
  isActive: boolean;
  isFleetCustomer: boolean;
}

export const toCustomerSummaryViewModel = ({
  customer,
  vehicleCount,
  deferredServiceCount,
}: CustomerSummaryInput): CustomerSummaryViewModel => {
  const displayName =
    customer.fullName?.trim() ||
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
    customer.fullNameQBO?.trim() ||
    "—";

  return {
    id: customer._id,
    displayName,
    subtitle:
      customer.companyName?.trim() || (customer.externalId ? `${customer.externalId}` : null),
    vehicleCount,
    deferredServiceCount,
    totalSales: customer.totalSales ?? null,
    balance: customer.outstandingBalance ?? null,
    repairOrderCount: customer.roCount ?? null,
    isActive: customer.isActive !== false,
    isFleetCustomer: Boolean(customer.isFleetCustomer),
  };
};
